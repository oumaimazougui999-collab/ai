import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  CalendarDays,
  CheckCircle2,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Upload,
  User,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";
import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { updateUser, user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [status, setStatus] = useState("active");
  const [createdAt, setCreatedAt] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await authService.getProfile();
        setUsername(data.username);
        setEmail(data.email);
        setRole(data.role || "student");
        setStatus(data.status || "active");
        setCreatedAt(data.createdAt || "");
        setProfileImage(data.profileImage || "");
        setImagePreview(data.profileImage || "");
      } catch (error) {
        toast.error("Failed to fetch profile data.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const memberSince = useMemo(() => {
    if (!createdAt) {
      return "Recently joined";
    }

    const parsed = new Date(createdAt);
    if (Number.isNaN(parsed.getTime())) {
      return "Recently joined";
    }

    return parsed.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [createdAt]);

  const initials = useMemo(() => {
    const source = username || authUser?.username || "User";
    return source
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [username, authUser]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("email", email);

      if (selectedImageFile) {
        formData.append("profileImage", selectedImageFile);
      }

      const response = await authService.updateProfile(formData);
      const updatedProfile = response.data;

      setProfileImage(updatedProfile.profileImage || "");
      setImagePreview(updatedProfile.profileImage || imagePreview);
      setSelectedImageFile(null);
      setRole(updatedProfile.role || role);
      setStatus(updatedProfile.status || status);
      updateUser(updatedProfile);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.message || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (newPassword !== confirmNewPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long.");
      return;
    }

    setPasswordLoading(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      toast.error(error.message || "Failed to change password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="page-shell">
      <PageHeader title="Profile Settings" />

      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-[linear-gradient(135deg,rgba(244,246,255,0.95),rgba(255,255,255,0.92),rgba(239,246,255,0.95))] p-6 shadow-xl shadow-slate-200/50 md:p-8 animate-fade-soft">
        <div className="absolute -top-16 right-0 h-40 w-40 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-sky-200/40 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[1.75rem] border border-white/70 bg-white/75 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl animate-pop-in">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-5">
                <div className="relative">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt={username || "User"}
                      className="h-28 w-28 rounded-[1.5rem] object-cover ring-4 ring-white shadow-xl shadow-indigo-500/15"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-indigo-600 to-blue-600 text-3xl font-semibold text-white shadow-xl shadow-indigo-500/20">
                      {initials}
                    </div>
                  )}
                  <label
                    htmlFor="profile-image"
                    className="absolute -bottom-2 -right-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 transition-transform duration-200 hover:scale-105"
                  >
                    <Camera className="h-4 w-4" strokeWidth={2.3} />
                  </label>
                  <input
                    id="profile-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
                    {role}
                  </div>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                    {username}
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">{email}</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account Status
                  </p>
                  <div className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-indigo-500" strokeWidth={2.5} />
                    {status}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Member Since
                  </p>
                  <div className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <CalendarDays className="h-4 w-4 text-sky-500" strokeWidth={2.5} />
                    {memberSince}
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-8 space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Username
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Profile photo
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Upload a JPG, PNG, or WebP image up to 5MB.
                    </p>
                  </div>
                  <label
                    htmlFor="profile-image-inline"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:scale-[1.02]"
                  >
                    <Upload className="h-4 w-4" strokeWidth={2.4} />
                    Choose Image
                  </label>
                  <input
                    id="profile-image-inline"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
                {selectedImageFile && (
                  <p className="mt-3 text-xs font-medium text-indigo-700">
                    Selected: {selectedImageFile.name}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={profileLoading}>
                  {profileLoading ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </section>

          <section className="space-y-6">
            <div className="rounded-[1.75rem] border border-slate-200/70 bg-white/80 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl animate-pop-in" style={{ animationDelay: '0.06s' }}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 text-slate-700">
                  <Shield className="h-5 w-5" strokeWidth={2.1} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Account Overview</h3>
                  <p className="text-sm text-slate-500">
                    Quick details about your current account.
                  </p>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{role}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
                  <p className="mt-2 text-sm font-semibold capitalize text-slate-900">{status}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Profile Image</p>
                  <p className="mt-2 text-sm text-slate-600">
                    {profileImage ? "Uploaded and active across your account." : "No image uploaded yet."}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200/70 bg-white/80 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl animate-pop-in" style={{ animationDelay: '0.12s' }}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-rose-100 text-slate-700">
                  <Lock className="h-5 w-5" strokeWidth={2.1} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Change Password</h3>
                  <p className="text-sm text-slate-500">
                    Keep your account secure with a new password.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      required
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      required
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(event) => setConfirmNewPassword(event.target.value)}
                      required
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={passwordLoading}>
                    {passwordLoading ? "Changing..." : "Change Password"}
                  </Button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
