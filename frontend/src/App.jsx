import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

// Protected Route Components
import ProtectedRoute from './components/ProtectedRoute';
import CustomerProtectedRoute from './components/CustomerProtectedRoute';

// Staff Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Products from './pages/Products';
import KYC from './pages/KYC';
import Underwriting from './pages/Underwriting';
import Approval from './pages/Approval';
import Loan from './pages/Loan';
import Emi from './pages/Emi';
import Collection from './pages/Collection';

// Detailed Pages
import LeadDetail from './detailed-pages/LeadDetail';
import KYCDetail from './detailed-pages/KYCDetail';
import UnderwritingDetail from './detailed-pages/UnderwritingDetail';
import ApprovalDetail from './detailed-pages/ApprovalDetail';
import LoanDetail from './detailed-pages/LoanDetail';

// Customer Pages
import CustomerRegister from './pages/customer/CustomerRegister';
import CustomerVerifyOtp from './pages/customer/CustomerVerifyOtp';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerDashboard from './pages/customer/CustomerDashboard';

// Customer Loan Application
import CustomerApply from './pages/customer/application/CustomerApply';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==================== PUBLIC ROUTES ==================== */}

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<Login />} />

        <Route
          path="/customer/register"
          element={<CustomerRegister />}
        />

        <Route
          path="/customer/verify-otp"
          element={<CustomerVerifyOtp />}
        />

        <Route
          path="/customer/login"
          element={<CustomerLogin />}
        />

        {/* ==================== STAFF PROTECTED ROUTES ==================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Leads List */}
        <Route
          path="/leads"
          element={
            <ProtectedRoute>
              <Leads />
            </ProtectedRoute>
          }
        />

        {/* Lead Detail */}
        <Route
          path="/leads/:id"
          element={
            <ProtectedRoute>
              <LeadDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />

        {/* KYC — Global List */}
        <Route
          path="/kyc"
          element={
            <ProtectedRoute>
              <KYC />
            </ProtectedRoute>
          }
        />

        {/* KYC Detail — Lead Specific */}
        <Route
          path="/kyc/:leadId"
          element={
            <ProtectedRoute>
              <KYCDetail />
            </ProtectedRoute>
          }
        />

        {/* Underwriting — Global List */}
        <Route
          path="/underwriting"
          element={
            <ProtectedRoute>
              <Underwriting />
            </ProtectedRoute>
          }
        />

        {/* Underwriting Detail — Lead Specific */}
        <Route
          path="/underwriting/:leadId"
          element={
            <ProtectedRoute>
              <UnderwritingDetail />
            </ProtectedRoute>
          }
        />

        {/* Approval — Global List */}
        <Route
          path="/approval"
          element={
            <ProtectedRoute>
              <Approval />
            </ProtectedRoute>
          }
        />

        {/* Approval Detail — Lead Specific */}
        <Route
          path="/approval/:leadId"
          element={
            <ProtectedRoute>
              <ApprovalDetail />
            </ProtectedRoute>
          }
        />

        {/* Loans — Global List */}
        <Route
          path="/loans"
          element={
            <ProtectedRoute>
              <Loan />
            </ProtectedRoute>
          }
        />

        {/* Loan Detail — Lead Specific */}
        <Route
          path="/loans/:leadId"
          element={
            <ProtectedRoute>
              <LoanDetail />
            </ProtectedRoute>
          }
        />

        {/* EMI */}
        <Route
          path="/emi"
          element={
            <ProtectedRoute>
              <Emi />
            </ProtectedRoute>
          }
        />

        <Route
          path="/emi/:loanId"
          element={
            <ProtectedRoute>
              <Emi />
            </ProtectedRoute>
          }
        />

        {/* Collection */}
        <Route
          path="/collection"
          element={
            <ProtectedRoute>
              <Collection />
            </ProtectedRoute>
          }
        />

        <Route
          path="/collection/:loanId"
          element={
            <ProtectedRoute>
              <Collection />
            </ProtectedRoute>
          }
        />

        {/* ==================== CUSTOMER PROTECTED ROUTES ==================== */}

        <Route
          path="/customer/dashboard"
          element={
            <CustomerProtectedRoute>
              <CustomerDashboard />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/customer/apply"
          element={
            <CustomerProtectedRoute>
              <CustomerApply />
            </CustomerProtectedRoute>
          }
        />

        {/* ==================== FALLBACK ==================== */}

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;