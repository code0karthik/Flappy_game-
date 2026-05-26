const { exec } = require('child_process');
const fs = require('fs');

let timeout;

console.log("Auto-commit watcher started. Watching for file changes...");

fs.watch('./', { recursive: true }, (eventType, filename) => {
    // Ignore git internals, node_modules, and the watcher script itself
    if (!filename || filename.includes('.git') || filename.includes('node_modules') || filename === 'auto-commit.js') {
        return;
    }

    // Debounce to group multiple file changes into a single commit
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        console.log(`Changes detected (last modified: ${filename}). Committing and pushing...`);
        
        // First check if there are actual changes
        exec('git status -s', (err, stdout) => {
            if (!stdout.trim()) {
                return;
            }
            
            // If changes exist, add, commit, and push
            exec('git add . && git commit -m "Auto-commit: manual file changes" && git push', (error, out, stderr) => {
                if (error) {
                    console.error(`Error pushing changes: ${error.message}`);
                } else {
                    console.log(`Pushed to GitHub successfully.`);
                }
            });
        });
    }, 3000); // 3 second delay after the last save to run the commit
});
