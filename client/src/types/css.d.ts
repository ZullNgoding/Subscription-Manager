// Declaration for CSS imports (tells TypeScript CSS is valid)
declare module '*.css' {
    const content: { [className: string]: string };
    export default content;
  }
  
  // Optional: For global CSS (side-effect imports like in index.tsx)
  declare module '*.module.css' {
    const classes: { [key: string]: string };
    export default classes;
  }