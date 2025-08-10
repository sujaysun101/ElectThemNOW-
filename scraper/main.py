"""
ElectThemNOW! Polling Data Scraper

Main entry point for the polling data collection system.
Orchestrates scraping from multiple sources and stores results in database.
"""

import asyncio
import logging
import os
import sys
from datetime import datetime, timedelta
from typing import List

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import settings
from scrapers.fivethirtyeight import FiveThirtyEightScraper
from scrapers.realclearpolitics import RealClearPoliticsScraper
from scrapers.cnn import CNNScraper
from database import get_database_session, ScrapingLog
from aggregation.poll_aggregator import PollAggregator

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/scraper.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

class ScrapingOrchestrator:
    """Coordinates scraping activities across all sources"""
    
    def __init__(self):
        self.scrapers = [
            FiveThirtyEightScraper(),
            RealClearPoliticsScraper(),
            CNNScraper()
        ]
        self.aggregator = PollAggregator()
    
    async def run_daily_scrape(self) -> None:
        """Run the daily scraping process for all sources"""
        logger.info("🚀 Starting daily scraping process...")
        
        total_polls_found = 0
        total_polls_added = 0
        total_polls_updated = 0
        
        # Scrape each source
        for scraper in self.scrapers:
            try:
                logger.info(f"📊 Starting scrape for {scraper.source_name}...")
                
                # Log scraping start
                with get_database_session() as db:
                    scraping_log = ScrapingLog(
                        source=scraper.source_name,
                        start_time=datetime.utcnow(),
                        status="in_progress"
                    )
                    db.add(scraping_log)
                    db.commit()
                    log_id = scraping_log.id
                
                # Run the scraper
                result = await scraper.scrape_all_races()
                
                total_polls_found += result.polls_found
                total_polls_added += result.polls_added
                total_polls_updated += result.polls_updated
                
                # Update scraping log
                with get_database_session() as db:
                    scraping_log = db.query(ScrapingLog).filter(ScrapingLog.id == log_id).first()
                    if scraping_log:
                        scraping_log.end_time = datetime.utcnow()
                        scraping_log.status = "success"
                        scraping_log.polls_found = result.polls_found
                        scraping_log.polls_added = result.polls_added
                        scraping_log.polls_updated = result.polls_updated
                        scraping_log.metadata = result.metadata
                        db.commit()
                
                logger.info(
                    f"✅ Completed {scraper.source_name}: "
                    f"{result.polls_found} found, {result.polls_added} added, "
                    f"{result.polls_updated} updated"
                )
                
            except Exception as e:
                logger.error(f"❌ Error scraping {scraper.source_name}: {str(e)}")
                
                # Update scraping log with error
                with get_database_session() as db:
                    scraping_log = db.query(ScrapingLog).filter(ScrapingLog.id == log_id).first()
                    if scraping_log:
                        scraping_log.end_time = datetime.utcnow()
                        scraping_log.status = "error"
                        scraping_log.error_message = str(e)
                        db.commit()
        
        # Run aggregation after all scraping is complete
        logger.info("🔢 Starting poll aggregation...")
        try:
            aggregation_result = await self.aggregator.aggregate_all_races()
            logger.info(
                f"✅ Aggregation complete: {aggregation_result.races_processed} races processed"
            )
        except Exception as e:
            logger.error(f"❌ Error in aggregation: {str(e)}")
        
        logger.info(
            f"🎉 Daily scraping complete! Total: {total_polls_found} found, "
            f"{total_polls_added} added, {total_polls_updated} updated"
        )
    
    async def run_continuous_monitoring(self) -> None:
        """Run continuous monitoring for breaking polls"""
        logger.info("🔄 Starting continuous monitoring mode...")
        
        while True:
            try:
                # Check for breaking polls every hour
                for scraper in self.scrapers:
                    if hasattr(scraper, 'check_breaking_polls'):
                        await scraper.check_breaking_polls()
                
                # Wait for next check
                await asyncio.sleep(3600)  # 1 hour
                
            except Exception as e:
                logger.error(f"Error in continuous monitoring: {str(e)}")
                await asyncio.sleep(600)  # Wait 10 minutes on error
    
    def cleanup_old_data(self) -> None:
        """Remove old polls and data beyond retention period"""
        logger.info("🧹 Starting data cleanup...")
        
        cutoff_date = datetime.utcnow() - timedelta(days=settings.MAX_POLL_AGE_DAYS)
        
        with get_database_session() as db:
            # This would be implemented to clean up old polls
            # For now, just log the cleanup
            logger.info(f"Would clean up polls older than {cutoff_date}")

async def main():
    """Main entry point"""
    orchestrator = ScrapingOrchestrator()
    
    # Parse command line arguments
    import argparse
    parser = argparse.ArgumentParser(description='ElectThemNOW! Polling Data Scraper')
    parser.add_argument('--mode', choices=['daily', 'continuous', 'cleanup'], 
                       default='daily', help='Scraping mode')
    parser.add_argument('--source', help='Specific source to scrape (optional)')
    
    args = parser.parse_args()
    
    if args.mode == 'daily':
        await orchestrator.run_daily_scrape()
    elif args.mode == 'continuous':
        await orchestrator.run_continuous_monitoring()
    elif args.mode == 'cleanup':
        orchestrator.cleanup_old_data()

if __name__ == "__main__":
    # Run the main function
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("👋 Scraper stopped by user")
    except Exception as e:
        logger.error(f"💥 Fatal error: {str(e)}")
        sys.exit(1)
