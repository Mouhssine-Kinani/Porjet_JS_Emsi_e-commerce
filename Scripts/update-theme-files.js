const fs = require('fs');
const path = require('path');

// List of files to update
const filesToUpdate = [
    'categories.html',
    'customers.html',
    'orders.html',
    'products.html',
    'reviews.html'
];

// Tailwind config to inject
const tailwindConfig = `
    <!-- Tailwind CSS CDN with dark mode configuration -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        dark: {
                            800: '#1f2937',
                            900: '#111827',
                        }
                    }
                }
            }
        }
    </script>`;

// Theme script to inject
const themeScript = `
    <!-- Scripts -->
    <script type="module" src="../Scripts/theme.js"></script>`;

// Update each file
filesToUpdate.forEach(file => {
    const filePath = path.join(__dirname, '..', 'Html', file);
    
    try {
        // Read the file
        let content = fs.readFileSync(filePath, 'utf8');
        
        // 1. Replace Tailwind CDN with our configured version
        content = content.replace(
            /<!-- Tailwind CSS CDN -->\s*<script[^>]*>[\s\S]*?<\/script>/,
            tailwindConfig
        );
        
        // 2. Add theme.js script before other scripts
        content = content.replace(
            /(\s*<script type="module" src="\.\.\/Scripts\/)/,
            `${themeScript}$1`
        );
        
        // 3. Ensure body has proper classes
        content = content.replace(
            /<body([^>]*)class="/,
            '<body$1class="min-h-screen '
        );
        
        // 4. Update dark mode toggle button if it exists
        content = content.replace(
            /(id="darkModeToggle"[^>]*class=")/,
            '$1transition-colors '
        );
        
        // Write the updated content back to the file
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Updated ${file}`);
        
    } catch (error) {
        console.error(`❌ Error updating ${file}:`, error.message);
    }
});

console.log('\n🎉 Theme updates complete!');
