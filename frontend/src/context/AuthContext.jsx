import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { authApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem(
    "fintwin_token"
  );

  const login = async (email, password) => {
    const response = await authApi.login({
      email,
      password,
    });

    const {
      token: newToken,
      user: loggedInUser,
    } = response.data.data;

    localStorage.setItem(
      "fintwin_token",
      newToken
    );

    setUser(loggedInUser);

    return loggedInUser;
  };

  const register = async (
    name,
    email,
    password,
    currency = "INR"
  ) => {
    const response =
      await authApi.register({
        name,
        email,
        password,
        currency,
      });

    const {
      token: newToken,
      user: registeredUser,
    } = response.data.data;

    localStorage.setItem(
      "fintwin_token",
      newToken
    );

    setUser(registeredUser);

    return registeredUser;
  };

  const logout = () => {
    localStorage.removeItem(
      "fintwin_token"
    );

    setUser(null);
  };

  useEffect(() => {
    const loadUser = async () => {
      const storedToken =
        localStorage.getItem(
          "fintwin_token"
        );

      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response =
          await authApi.getCurrentUser();

        setUser(response.data.data);
      } catch (error) {
        localStorage.removeItem(
          "fintwin_token"
        );

        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};