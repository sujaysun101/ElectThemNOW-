const fs = require('fs');
const path = require('path');

// Files to fix
const filesToFix = [
  'src/pages/AboutPage.tsx',
  'src/pages/APIPage.tsx',
  'src/pages/MethodologyPage.tsx'
];

function fixMotionClassName(content) {
  // Replace className="..." in motion components with {...({ className: "..." } as any)}
  const regex = /(\s+)className="([^"]+)"/g;
  
  // Only replace if we're inside a motion component
  // This is a simple fix - in a real scenario, you'd want more sophisticated parsing
  const lines = content.split('\n');
  const fixedLines = lines.map(line => {
    // Check if this line contains className and is likely part of a motion component
    if (line.includes('className=') && 
        (line.includes('<motion.') || 
         (line.trim().startsWith('className=') && 
          lines[lines.indexOf(line) - 1] && 
          lines[lines.indexOf(line) - 1].includes('<motion.')))) {
      
      return line.replace(/(\s+)className="([^"]+)"/, '$1{...({ className: "$2" } as any)}');
    }
    return line;
  });
  
  return fixedLines.join('\n');
}

filesToFix.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const fixedContent = fixMotionClassName(content);
    fs.writeFileSync(fullPath, fixedContent);
    console.log(`Fixed ${filePath}`);
  } else {
    console.log(`File not found: ${filePath}`);
  }
});
