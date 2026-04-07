const fs = require('fs');
const path = require('path');

const files = [
  "src/ui/coursecard/CourseCard.jsx",
  "src/components/testimonials/Testimonials.jsx",
  "src/components/instructors/Instructors.jsx",
  "src/components/hero/Hero.jsx",
  "src/components/dashboards/TeacherDashboard.jsx",
  "src/components/dashboards/StudentDashboard.jsx",
  "src/components/dashboards/AdminDashboard.jsx",
  "src/components/categories/Categories.jsx",
  "src/components/about/About.jsx",
  "src/app/(main)/dashboard/teacher/courses/[id]/edit/page.jsx",
  "src/app/(main)/categories/page.tsx",
  "src/app/(main)/about/page.jsx",
  "src/app/(main)/dashboard/learn/[id]/page.jsx",
  "src/app/(main)/courses/[id]/page.jsx",
  "src/app/(main)/courses/create/page.jsx"
];

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Add import if not exists
  if (content.includes('<img') && !content.includes('import Image from "next/image"')) {
    const importStatement = 'import Image from "next/image";\n';
    
    // Find where to insert (after last import, or at top)
    const lastImportIndex = content.lastIndexOf('import ');
    if (lastImportIndex !== -1) {
      const endOfLine = content.indexOf('\n', lastImportIndex);
      content = content.slice(0, endOfLine + 1) + importStatement + content.slice(endOfLine + 1);
    } else {
      content = importStatement + content;
    }
    changed = true;
  }

  if (content.includes('<img')) {
    // Replace <img with <Image width={1000} height={1000}
    content = content.replace(/<img\b/g, '<Image width={1000} height={1000}');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
