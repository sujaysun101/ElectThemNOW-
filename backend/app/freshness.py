"""Honest data-freshness reporting for the API info endpoint."""
from datetime import datetime,timezone
def freshness_payload(last_scrape,sources,methodology_url,stale_after_hours=48,now=None):
    now=now or datetime.now(timezone.utc)
    if last_scrape is None:
        return {"last_scrape":None,"stale":True,"age_hours":None,"sources":list(sources),"methodology":methodology_url}
    age=(now-last_scrape).total_seconds()/3600.0
    return {"last_scrape":last_scrape.astimezone(timezone.utc).isoformat(),"age_hours":round(age,2),"stale":age>stale_after_hours,"sources":list(sources),"methodology":methodology_url}
def error_payload(message,status=500):
    return {"error":message,"status":status}
