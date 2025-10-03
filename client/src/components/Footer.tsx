import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-muted text-muted-foreground p-6 mt-8">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h3 className="text-lg font-semibold text-foreground">B2B Subscription Manager</h3>
            <p className="text-sm">Optimizing SaaS spending for businesses</p>
          </div>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-foreground">Terms of Service</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
        <div className="mt-4 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} B2B Subscription Manager. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;