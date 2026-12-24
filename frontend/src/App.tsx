
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Registration";
import Projects from "./pages/Projects";
import BrandVoices from "./pages/BrandVoices";
import Generator from "./pages/Generator";
import Content from "./pages/Content";
import Rewrite from "./pages/Rewrite";
import Repurpose from "./pages/Repurpose";
import SEO from "./pages/SEO";
import Translation from "./pages/Translation";
import PlaceholderPage from "./pages/PlaceholderPage";

function App() {
  return (
    <>
      <Toaster position="top-right" />

      <Routes>
        {/* Public authentication pages */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected workspace pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            }
          />

          <Route
            path="/projects"
            element={
              <AppLayout>
                  <Projects/>
              </AppLayout>
            }
          />

          <Route
            path="/generate"
            element={
              <AppLayout>
                <Generator/>
              </AppLayout>
            }
          />

          <Route
            path="/content"
            element={
              <AppLayout>
                <Content/>
              </AppLayout>
            }
          />

          <Route
            path="/brand-voices"
            element={
              <AppLayout>
                <BrandVoices/>
              </AppLayout>
            }
          />

          <Route
            path="/rewrite"
            element={
              <AppLayout>
                <Rewrite/>
              </AppLayout>
            }
          />

          <Route
            path="/repurpose"
            element={
              <AppLayout>
                <Repurpose/>
              </AppLayout>
            }
          />

          <Route
            path="/translate"
            element={
              <AppLayout>
                <Translation/>
              </AppLayout>
            }
          />

          <Route
            path="/seo"
            element={
              <AppLayout>
                <SEO/>
              </AppLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <AppLayout>
                <PlaceholderPage
                  title="Settings"
                  description="Manage your application preferences."
                />
              </AppLayout>
            }
          />
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page Not Found"
              description="The requested page does not exist."
            />
          }
        />
      </Routes>
    </>
  );
}

export default App;
