import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { AppDataProvider } from "@/context/AppDataContext";
import { MessagesProvider } from "@/context/MessagesContext";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import TherapistRoute from "@/components/layout/TherapistRoute";
import AppLayout from "@/components/layout/AppLayout";
import Homepage from "@/page/Homepage";
import Registerpage from "@/page/Registerpage";
import TherapistRegisterpage from "@/page/TherapistRegisterpage";
import Loginpage from "@/page/Loginpage";
import ResetPasswordpage from "@/page/ResetPasswordpage";
import Dashboardpage from "@/page/Dashboardpage";
import Moodpage from "@/page/Moodpage";
import Journalpage from "@/page/Journalpage";
import Habitspage from "@/page/Habitspage";
import Emergencypage from "@/page/Emergencypage";
import Messagespage from "@/page/Messagespage";
import PatientRegisterpage from "@/page/PatientRegisterpage";
import MoodCheckInpage from "@/page/MoodCheckInpage";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppDataProvider>
            <MessagesProvider>
            <Router>
              <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/login" element={<Loginpage />} />
                <Route path="/register" element={<Registerpage />} />
                <Route path="/register/therapist" element={<TherapistRegisterpage />} />
                <Route path="/reset-password" element={<ResetPasswordpage />} />
                <Route path="/emergency" element={<Emergencypage />} />

                <Route
                  path="/check-in"
                  element={
                    <ProtectedRoute>
                      <MoodCheckInpage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<Dashboardpage />} />
                  <Route path="/mood" element={<Moodpage />} />
                  <Route path="/journal" element={<Journalpage />} />
                  <Route path="/habits" element={<Habitspage />} />
                  <Route path="/messages" element={<Messagespage />} />
                  <Route
                    path="/patients/register"
                    element={
                      <TherapistRoute>
                        <PatientRegisterpage />
                      </TherapistRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
            </MessagesProvider>
          </AppDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
