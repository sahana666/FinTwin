import {
  Bell,
  CheckCircle2,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  Target,
  Wallet,
  X,
  LogOut,
  Trash2,
  CheckCheck,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { notificationsApi } from "../../services/api";

const Topbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] =
    useState(false);
  const [profileOpen, setProfileOpen] =
    useState(false);
  const [loadingNotifications, setLoadingNotifications] =
    useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  /*
   * ---------------------------------------
   * USER INFORMATION
   * ---------------------------------------
   */

  const displayName =
    user?.name ||
    user?.email?.split("@")[0] ||
    "User";

  const initial =
    displayName.charAt(0).toUpperCase();

  const email =
    user?.email || "No email available";

  const currency =
    user?.currency || "INR";

  /*
   * ---------------------------------------
   * NOTIFICATION ICON
   * ---------------------------------------
   */

  const getNotificationIcon = (type) => {
    switch (type) {
      case "critical":
        return ShieldAlert;

      case "attention":
        return ShieldAlert;

      case "positive":
        return CheckCircle2;

      case "info":
        return Wallet;

      case "goal":
        return Target;

      default:
        return Bell;
    }
  };

  /*
   * ---------------------------------------
   * NOTIFICATION STYLE
   * ---------------------------------------
   */

  const getNotificationIconStyle = (type) => {
    switch (type) {
      case "critical":
        return "bg-red-50 text-red-600";

      case "attention":
        return "bg-amber-50 text-amber-600";

      case "positive":
        return "bg-emerald-50 text-emerald-600";

      case "goal":
        return "bg-purple-50 text-purple-600";

      default:
        return "bg-blue-50 text-blue-600";
    }
  };

  /*
   * ---------------------------------------
   * LOAD REAL NOTIFICATIONS
   * ---------------------------------------
   */

  const loadNotifications = async () => {
    try {
      setLoadingNotifications(true);

      const response =
        await notificationsApi.getAll();

      const data =
        response?.data?.data;

      setNotifications(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Unable to load notifications:",
        error?.response?.data?.message ||
          error?.message
      );
    } finally {
      setLoadingNotifications(false);
    }
  };

  /*
   * ---------------------------------------
   * INITIAL LOAD + REFRESH
   * ---------------------------------------
   */

  useEffect(() => {
    if (!user) {
      return;
    }

    loadNotifications();

    /*
     * Check for new notifications
     * every 30 seconds.
     */
    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [user]);

  /*
   * ---------------------------------------
   * UNREAD NOTIFICATIONS
   * ---------------------------------------
   */

  const unreadNotifications =
    notifications.filter(
      (notification) =>
        notification.read === false
    );

  const hasUnread =
    unreadNotifications.length > 0;

  /*
   * ---------------------------------------
   * OPEN / CLOSE NOTIFICATIONS
   * ---------------------------------------
   */

  const handleNotifications = async () => {
    const willOpen =
      !notificationsOpen;

    setNotificationsOpen(willOpen);
    setProfileOpen(false);

    if (!willOpen) {
      return;
    }

    /*
     * When opened, mark all unread
     * notifications as read.
     */

    if (hasUnread) {
      try {
        await notificationsApi.markAllRead();

        setNotifications((current) =>
          current.map((notification) => ({
            ...notification,
            read: true,
          }))
        );
      } catch (error) {
        console.error(
          "Unable to mark notifications as read:",
          error?.response?.data?.message ||
            error?.message
        );
      }
    }
  };

  /*
   * ---------------------------------------
   * DELETE ONE NOTIFICATION
   * ---------------------------------------
   */

  const deleteNotification = async (
    notificationId
  ) => {
    try {
      await notificationsApi.delete(
        notificationId
      );

      setNotifications((current) =>
        current.filter(
          (notification) =>
            notification._id !==
              notificationId &&
            notification.id !==
              notificationId
        )
      );
    } catch (error) {
      console.error(
        "Unable to delete notification:",
        error?.response?.data?.message ||
          error?.message
      );
    }
  };

  /*
   * ---------------------------------------
   * CLEAR ALL NOTIFICATIONS
   * ---------------------------------------
   */

  const clearAllNotifications = async () => {
    try {
      await notificationsApi.deleteAll();

      setNotifications([]);
    } catch (error) {
      console.error(
        "Unable to clear notifications:",
        error?.response?.data?.message ||
          error?.message
      );
    }
  };

  /*
   * ---------------------------------------
   * PROFILE
   * ---------------------------------------
   */

  const handleProfile = () => {
    setProfileOpen((current) => !current);
    setNotificationsOpen(false);
  };

  const handleSettings = () => {
    setProfileOpen(false);
    navigate("/settings");
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
  };

  /*
   * ---------------------------------------
   * OUTSIDE CLICK
   * ---------------------------------------
   */

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setNotificationsOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target
        )
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  /*
   * ---------------------------------------
   * ESC KEY
   * ---------------------------------------
   */

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  /*
   * ---------------------------------------
   * RENDER
   * ---------------------------------------
   */

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">

      {/* LEFT */}
      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="relative hidden sm:block">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            placeholder="Search FinTwin..."
            className="h-10 w-64 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2 sm:gap-4">

        {/* =====================================
            NOTIFICATIONS
        ====================================== */}

        <div
          ref={notificationRef}
          className="relative"
        >
          <button
            type="button"
            onClick={handleNotifications}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
          >
            <Bell size={19} />

            {/* BLUE DOT ONLY WHEN UNREAD */}
            {hasUnread && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-500 ring-2 ring-white" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 z-50 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/10">

              {/* HEADER */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

                <div>
                  <div className="flex items-center gap-2">

                    <h3 className="text-sm font-semibold text-slate-950">
                      Notifications
                    </h3>

                    {notifications.length > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                        {notifications.length}
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 text-xs text-slate-400">
                    Your financial updates
                  </p>
                </div>

                <div className="flex items-center gap-1">

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={
                        clearAllNotifications
                      }
                      className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      Clear all
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setNotificationsOpen(false)
                    }
                    aria-label="Close notifications"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* LOADING */}
              {loadingNotifications &&
              notifications.length === 0 ? (
                <div className="px-5 py-10 text-center">

                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />

                  <p className="mt-4 text-xs text-slate-400">
                    Loading financial updates...
                  </p>
                </div>
              ) : notifications.length ===
                0 ? (

                /* EMPTY */
                <div className="px-5 py-10 text-center">

                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50">
                    <Bell
                      size={20}
                      className="text-slate-400"
                    />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    All caught up
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    New financial updates will appear here.
                  </p>
                </div>

              ) : (

                /* NOTIFICATION LIST */
                <div className="max-h-[430px] overflow-y-auto">

                  {notifications.map(
                    (notification) => {

                      const Icon =
                        getNotificationIcon(
                          notification.type
                        );

                      const notificationId =
                        notification._id ||
                        notification.id;

                      const isUnread =
                        notification.read ===
                        false;

                      return (
                        <div
                          key={notificationId}
                          className={`group border-b border-slate-100 px-5 py-4 transition last:border-b-0 hover:bg-slate-50 ${
                            isUnread
                              ? "bg-blue-50/30"
                              : ""
                          }`}
                        >

                          <div className="flex gap-3">

                            {/* ICON */}
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${getNotificationIconStyle(
                                notification.type
                              )}`}
                            >
                              <Icon size={17} />
                            </div>

                            {/* CONTENT */}
                            <div className="min-w-0 flex-1">

                              <div className="flex items-start justify-between gap-2">

                                <div className="flex min-w-0 items-center gap-2">

                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {notification.title}
                                  </p>

                                  {isUnread && (
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                                  )}
                                </div>

                                {/* DELETE */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteNotification(
                                      notificationId
                                    )
                                  }
                                  aria-label={`Delete ${notification.title}`}
                                  className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 focus:opacity-100"
                                >
                                  <Trash2 size={15} />
                                </button>

                              </div>

                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                {notification.message}
                              </p>

                              {notification.createdAt && (
                                <p className="mt-2 text-[10px] text-slate-400">
                                  {new Date(
                                    notification.createdAt
                                  ).toLocaleString(
                                    "en-IN",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      hour: "numeric",
                                      minute: "2-digit",
                                    }
                                  )}
                                </p>
                              )}

                            </div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              {/* FOOTER */}
              {notifications.length > 0 && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">

                    <CheckCheck size={14} />

                    <span>
                      Opening this panel marks notifications as read.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden h-7 w-px bg-slate-200 sm:block" />

        {/* =====================================
            PROFILE
        ====================================== */}

        <div
          ref={profileRef}
          className="relative"
        >

          <button
            type="button"
            onClick={handleProfile}
            aria-label="Open profile"
            aria-expanded={profileOpen}
            className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-100"
          >

            <div className="hidden text-right sm:block">

              <p className="text-sm font-semibold text-slate-800">
                {displayName}
              </p>

              <p className="text-[11px] text-slate-400">
                Financial workspace
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
              {initial}
            </div>

          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/10">

              {/* PROFILE HEADER */}
              <div className="border-b border-slate-100 bg-slate-50 px-5 py-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-base font-bold text-blue-600">
                    {initial}
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-slate-900">
                      {displayName}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {email}
                    </p>

                  </div>
                </div>
              </div>

              {/* PROFILE DETAILS */}
              <div className="px-5 py-4">

                <div className="flex items-center justify-between py-2">

                  <span className="text-xs text-slate-400">
                    Currency
                  </span>

                  <span className="text-sm font-medium text-slate-700">
                    {currency}
                  </span>

                </div>

                <div className="flex items-center justify-between py-2">

                  <span className="text-xs text-slate-400">
                    Account
                  </span>

                  <span className="text-sm font-medium text-emerald-600">
                    Active
                  </span>

                </div>
              </div>

              {/* PROFILE ACTIONS */}
              <div className="border-t border-slate-100 p-2">

                <button
                  type="button"
                  onClick={handleSettings}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
                >
                  <Settings size={17} />

                  <span>
                    Financial profile & settings
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={17} />

                  <span>
                    Sign out
                  </span>
                </button>

              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;