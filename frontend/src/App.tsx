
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
                <PlaceholderPage
                  title="Content Library"
                  description="View, edit and manage your generated content."
                />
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
                <PlaceholderPage
                  title="Rewrite Content"
                  description="Improve your content with AI rewriting tools."
                />
              </AppLayout>
            }
          />

          <Route
            path="/repurpose"
            element={
              <AppLayout>
                <PlaceholderPage
                  title="Repurpose Content"
                  description="Transform existing content into other formats."
                />
              </AppLayout>
            }
          />

          <Route
            path="/translate"
            element={
              <AppLayout>
                <PlaceholderPage
                  title="Translate Content"
                  description="Translate your content into different languages."
                />
              </AppLayout>
            }
          />

          <Route
            path="/seo"
            element={
              <AppLayout>
                <PlaceholderPage
                  title="SEO Analyzer"
                  description="Analyze keywords, readability and SEO performance."
                />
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
