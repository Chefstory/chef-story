import { createBrowserRouter } from 'react-router-dom';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { AdminAuthLayout } from '@/layouts/AdminAuthLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { TableEntry } from '@/pages/TableEntry';
import { Menu } from '@/pages/Menu';
import { Checkout } from '@/pages/Checkout';
import { OrderStatus } from '@/pages/OrderStatus';
import { Login } from '@/pages/admin/Login';
import { OrdersBoard } from '@/pages/admin/OrdersBoard';
import { QrCodes } from '@/pages/admin/QrCodes';
import { NotFound } from '@/pages/NotFound';

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: '/t/:token', element: <TableEntry /> },
      { path: '/menu', element: <Menu /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/order/:orderId', element: <OrderStatus /> },
    ],
  },
  {
    element: <AdminAuthLayout />,
    children: [
      { path: '/admin/login', element: <Login /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { path: '/admin', element: <OrdersBoard /> },
              { path: '/admin/qr', element: <QrCodes /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
]);
