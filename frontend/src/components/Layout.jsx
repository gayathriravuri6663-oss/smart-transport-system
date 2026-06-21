import { Link } from 'react-router-dom';

const Layout = ({ children }) => (
  <div className="flex min-h-screen flex-col">
    {children}
  </div>
);

export default Layout;
