"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconUser,
  IconMail,
  IconPhone,
  IconMapPin,
  IconInfoCircle,
  IconLink,
  IconLock,
  IconCreditCard,
  IconChevronLeft,
  IconCamera,
} from "@tabler/icons-react";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUser } from "@/src/features/auth/state/selectors/token.selectors";
import { useUpdateProfile } from "@/src/features/profile/hooks/use-update-profile";
import { ProfileFormData } from "../types/profile.types";
import { ProfileFormSchema } from "../dto/profile.dto";

interface IEditProfileForm {
  userId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  imageUrl?: string;
  description?: string | null;
  country?: string | null;
  phoneNumber?: string | null;
  defaultCurrency?: "USD" | "NGN" | "EUR" | null;

  role?: string | null;
  onClose: () => void;
}

const EditProfileForm: React.FC<IEditProfileForm> = ({
  onClose,
  firstName,
  lastName,
  email,
  imageUrl,
  description,
  country,
  phoneNumber,
  defaultCurrency,
  role,
}) => {
  const user = useTokenStore(selectUser);
  const isArtistOwner = user?.role === "ARTIST" || role === "ARTIST";
  const { mutateAsync: updateProfile, isPending: isUpdating } =
    useUpdateProfile();

  const [profileImage, setProfileImage] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const imageFileRef = useRef<File | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, dirtyFields },
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(ProfileFormSchema),
    defaultValues: {
      firstName: firstName ?? user?.firstName ?? "",
      lastName: lastName ?? "",
      email: email ?? user?.email ?? "",
      role: role ?? user?.role ?? "",
      country: country ?? "",
      phoneNumber: phoneNumber ?? "",
      description: description ?? "",
      defaultCurrency: defaultCurrency ?? user?.defaultCurrency ?? "",
    },
  });
  // Subscribe to dirty fields so async profile resets preserve edits in progress.
  void dirtyFields;

  useEffect(() => {
    const currentImage = imageUrl || user?.imageUrl;
    if (currentImage && !imageFile) {
      setProfileImage(currentImage);
    }
  }, [imageUrl, user?.imageUrl, imageFile]);

  useEffect(() => {
    reset(
      {
        firstName: firstName ?? user?.firstName ?? "",
        lastName: lastName ?? "",
        email: email ?? user?.email ?? "",
        role: role ?? user?.role ?? "",
        country: country ?? "",
        phoneNumber: phoneNumber ?? "",
        description: description ?? "",
        defaultCurrency: defaultCurrency ?? user?.defaultCurrency ?? "",
      },
      { keepDirtyValues: true },
    );
  }, [
    reset,
    firstName,
    lastName,
    email,
    role,
    country,
    phoneNumber,
    description,
    defaultCurrency,
    user?.firstName,
    user?.email,
    user?.role,
    user?.defaultCurrency,
  ]);

  useEffect(() => {
    setHasChanges(isDirty || !!imageFile);
  }, [isDirty, imageFile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = "";

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    setImageFile(file);
    imageFileRef.current = file;

    const previewUrl = URL.createObjectURL(file);
    setProfileImage(previewUrl);
  };

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const currentFile = imageFileRef.current;

      const updatePayload = {
        firstName: data.firstName || undefined,
        lastName: data.lastName || undefined,
        email: data.email || undefined,
        role: data.role || undefined,
        country: data.country || undefined,
        phoneNumber: data.phoneNumber || undefined,
        description: data.description || undefined,
        defaultCurrency:
          isArtistOwner && dirtyFields.defaultCurrency && data.defaultCurrency
            ? data.defaultCurrency
            : undefined,
        oldPassword: data.oldPassword || undefined,
        newPassword: data.newPassword || undefined,
        profileImage: currentFile || undefined,
      };

      await updateProfile(updatePayload);
      onClose();
    } catch {
      // Avoid exposing profile update details in the browser console.
    }
  };

  const handleBackToProfile = () => {
    if (hasChanges) {
      const confirmLeave = window.confirm(
        "You have unsaved changes. Are you sure you want to leave?",
      );
      if (confirmLeave) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-subtle bg-surface-raised px-page-gutter py-3 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handleBackToProfile}
            className="rounded-full p-1.5 text-text-secondary transition-colors hover:bg-surface-subtle sm:p-2"
          >
            <IconChevronLeft size={30} />
          </button>
          <h1 className="font-heading text-heading-3 font-bold text-text-primary">
            Edit Profile
          </h1>
        </div>
        <button
          type="submit"
          disabled={isUpdating || !hasChanges}
          className="app-button-action py-1 transition-transform hover:scale-105 active:scale-95 sm:py-2"
        >
          {isUpdating ? "Saving..." : "Save"}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-page-gutter py-section-compact">
        <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
          {/* Profile Picture Section */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              Profile Picture
            </h2>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <div className="relative">
                <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-surface-subtle shadow-lg sm:h-32 sm:w-32">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                      <IconUser
                        size={36}
                        className="text-white sm:h-12 sm:w-12"
                      />
                    </div>
                  )}
                </div>
                <label
                  htmlFor="profile-image"
                  className="absolute right-0 bottom-0 cursor-pointer rounded-full bg-surface-inverse p-1.5 text-text-inverse shadow-lg transition-colors hover:bg-surface-inverse/80 sm:p-2"
                >
                  <IconCamera size={16} className="sm:h-5 sm:w-5" />
                  <input
                    id="profile-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="text-center sm:text-left">
                <p className="font-body mb-1 text-body-sm text-text-secondary sm:mb-2">
                  Upload a new profile picture
                </p>
                <p className="font-body text-caption text-text-muted">
                  JPG, PNG or GIF. Max size 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  First Name
                </label>
                <div className="relative">
                  <IconUser
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("firstName")}
                    type="text"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter first name"
                  />
                </div>
                {errors.firstName && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Last Name
                </label>
                <div className="relative">
                  <IconUser
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("lastName")}
                    type="text"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter last name"
                  />
                </div>
                {errors.lastName && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Email
                </label>
                <div className="relative">
                  <IconMail
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("email")}
                    type="email"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter email"
                  />
                </div>
                {errors.email && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Phone Number
                </label>
                <div className="relative">
                  <IconPhone
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("phoneNumber")}
                    type="tel"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Location
                </label>
                <div className="relative">
                  <IconMapPin
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("country")}
                    type="text"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter location"
                  />
                </div>
                {errors.country && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.country.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  User Type
                </label>
                <select
                  {...register("role")}
                  className="app-form-control app-form-control-responsive"
                >
                  <option value="">
                    Select type
                  </option>
                  <option value="ARTIST">Artist</option>
                  <option value="BUYER">Buyer</option>
                </select>
                {errors.role && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.role.message}
                  </p>
                )}
              </div>
              {isArtistOwner && (
                <div>
                  <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                    Default Listing Currency
                  </label>
                  <select
                    {...register("defaultCurrency")}
                    className="app-form-control app-form-control-responsive"
                  >
                    <option value="" disabled>
                      Choose a default currency
                    </option>
                    <option value="USD">USD</option>
                    <option value="NGN">NGN</option>
                    <option value="EUR">EUR</option>
                  </select>
                  <p className="font-body mt-1 text-caption text-text-muted">
                    Applies to new assets and collections only.
                  </p>
                  {errors.defaultCurrency && (
                    <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                      {errors.defaultCurrency.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* About Me Section */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              About Me
            </h2>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Description
                </label>
                <textarea
                  {...register("description")}
                  rows={4}
                  className="app-form-control app-form-control-responsive app-form-control-compact min-h-28 resize-y"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
          </div>

          {/* Links Section */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              Social Links
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="font-body text-caption text-text-secondary sm:text-body-sm">
                Connect your social media accounts (Coming soon)
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <button
                  type="button"
                  className="font-display rounded-control border border-border-subtle px-3 py-1.5 text-caption tracking-wider text-text-muted transition-colors hover:bg-surface-subtle sm:px-4 sm:py-2 sm:text-body-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-text-muted sm:mr-2"
                  />
                  Instagram
                </button>
                <button
                  type="button"
                  className="font-display rounded-control border border-border-subtle px-3 py-1.5 text-caption tracking-wider text-text-muted transition-colors hover:bg-surface-subtle sm:px-4 sm:py-2 sm:text-body-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-text-muted sm:mr-2"
                  />
                  Twitter
                </button>
                <button
                  type="button"
                  className="font-display rounded-control border border-border-subtle px-3 py-1.5 text-caption tracking-wider text-text-muted transition-colors hover:bg-surface-subtle sm:px-4 sm:py-2 sm:text-body-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-text-muted sm:mr-2"
                  />
                  Facebook
                </button>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              Security
            </h2>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Old Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("oldPassword")}
                    type="password"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter old password"
                  />
                </div>
                {errors.oldPassword && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.oldPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  New Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("newPassword")}
                    type="password"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Enter new password"
                  />
                </div>
                {errors.newPassword && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-body mb-1.5 block text-caption font-medium text-text-secondary sm:mb-2 sm:text-body-sm">
                  Confirm New Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted"
                    size={18}
                  />
                  <input
                    {...register("confirmPassword")}
                    type="password"
                    className="app-form-control app-form-control-responsive app-form-control-icon"
                    placeholder="Confirm new password"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="font-body mt-1 text-caption text-status-danger sm:text-body-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="app-card">
            <h2 className="font-heading text-heading-4 mb-4 font-semibold text-text-primary sm:mb-6">
              Payment Information
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="font-body text-caption text-text-secondary sm:text-body-sm">
                Manage your payment methods (Coming soon)
              </p>
              <button
                type="button"
                className="font-display flex w-fit items-center gap-2 rounded-control border border-border-subtle px-3 py-1.5 text-caption tracking-wider text-nowrap text-text-muted transition-colors hover:bg-surface-subtle sm:px-4 sm:py-2 sm:text-body-sm"
                disabled
              >
                <IconCreditCard
                  size={14}
                  className="mr-1.5 inline text-text-muted sm:mr-2"
                />
                Add Payment Method
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default EditProfileForm;
