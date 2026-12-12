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
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handleBackToProfile}
            className="rounded-full p-1.5 transition-colors hover:bg-gray-100 sm:p-2"
          >
            <IconChevronLeft size={30} />
          </button>
          <h1 className="font-helvetica text=neutral-800 text-lg font-bold sm:text-2xl">
            Edit Profile
          </h1>
        </div>
        <button
          type="submit"
          disabled={isUpdating || !hasChanges}
          className="font-bebas relative z-10 rounded-lg bg-[#1E3A8A] px-2 py-1 text-sm font-normal tracking-wider text-white shadow-sm transition-all duration-300 hover:scale-105 active:scale-95 sm:px-4 sm:py-2 lg:text-[16px]"
        >
          {isUpdating ? "Saving..." : "Save"}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
          {/* Profile Picture Section */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold text-neutral-800 sm:mb-6 sm:text-xl">
              Profile Picture
            </h2>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <div className="relative">
                <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-lg sm:h-32 sm:w-32">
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
                  className="absolute right-0 bottom-0 cursor-pointer rounded-full bg-black p-1.5 text-white shadow-lg transition-colors hover:bg-gray-800 sm:p-2"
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
                <p className="font-grotesk mb-1 text-[12px] text-neutral-600 sm:mb-2 sm:text-sm">
                  Upload a new profile picture
                </p>
                <p className="font-grotesk text-[10px] text-neutral-400 sm:text-xs">
                  JPG, PNG or GIF. Max size 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold sm:mb-6 sm:text-xl">
              Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <div>
                <label className="font-grotesk mb-1.5 block text-[12px] font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  First Name
                </label>
                <div className="relative">
                  <IconUser
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("firstName")}
                    type="text"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter first name"
                  />
                </div>
                {errors.firstName && (
                  <p className="font-grotesk mt-1 text-[12px] text-red-600 sm:text-sm">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-[12px] font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Last Name
                </label>
                <div className="relative">
                  <IconUser
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("lastName")}
                    type="text"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter last name"
                  />
                </div>
                {errors.lastName && (
                  <p className="font-grotesk mt-1 text-[12px] text-red-600 sm:text-sm">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Email
                </label>
                <div className="relative">
                  <IconMail
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("email")}
                    type="email"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter email"
                  />
                </div>
                {errors.email && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Phone Number
                </label>
                <div className="relative">
                  <IconPhone
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("phoneNumber")}
                    type="tel"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Location
                </label>
                <div className="relative">
                  <IconMapPin
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("country")}
                    type="text"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter location"
                  />
                </div>
                {errors.country && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.country.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  User Type
                </label>
                <select
                  {...register("role")}
                  className="font-grotesk w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-neutral-800 accent-neutral-800 transition-all focus:border-transparent sm:py-3 sm:text-base"
                >
                  <option value="" className="accent-neutral-800">
                    Select type
                  </option>
                  <option value="ARTIST">Artist</option>
                  <option value="BUYER">Buyer</option>
                </select>
                {errors.role && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.role.message}
                  </p>
                )}
              </div>
              {isArtistOwner && (
                <div>
                  <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                    Default Listing Currency
                  </label>
                  <select
                    {...register("defaultCurrency")}
                    className="font-grotesk w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-neutral-800 transition-all focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base"
                  >
                    <option value="" disabled>
                      Choose a default currency
                    </option>
                    <option value="USD">USD</option>
                    <option value="NGN">NGN</option>
                    <option value="EUR">EUR</option>
                  </select>
                  <p className="font-grotesk mt-1 text-xs text-neutral-500">
                    Applies to new assets and collections only.
                  </p>
                  {errors.defaultCurrency && (
                    <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                      {errors.defaultCurrency.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* About Me Section */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold text-neutral-800 sm:mb-6 sm:text-xl">
              About Me
            </h2>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Description
                </label>
                <textarea
                  {...register("description")}
                  rows={4}
                  className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
          </div>

          {/* Links Section */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold text-neutral-800 sm:mb-6 sm:text-xl">
              Social Links
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="font-grotesk text-xs text-neutral-600 sm:text-sm">
                Connect your social media accounts (Coming soon)
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <button
                  type="button"
                  className="font-bebas rounded-lg border border-gray-300 px-3 py-1.5 text-xs tracking-wider transition-colors hover:bg-gray-50 sm:px-4 sm:py-2 sm:text-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-neutral-400 sm:mr-2"
                  />
                  Instagram
                </button>
                <button
                  type="button"
                  className="font-bebas rounded-lg border border-gray-300 px-3 py-1.5 text-xs tracking-wider transition-colors hover:bg-gray-50 sm:px-4 sm:py-2 sm:text-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-neutral-400 sm:mr-2"
                  />
                  Twitter
                </button>
                <button
                  type="button"
                  className="font-bebas rounded-lg border border-gray-300 px-3 py-1.5 text-xs tracking-wider transition-colors hover:bg-gray-50 sm:px-4 sm:py-2 sm:text-sm"
                  disabled
                >
                  <IconLink
                    size={14}
                    className="mr-1.5 inline text-neutral-400 sm:mr-2"
                  />
                  Facebook
                </button>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold text-neutral-800 sm:mb-6 sm:text-xl">
              Security
            </h2>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Old Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("oldPassword")}
                    type="password"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter old password"
                  />
                </div>
                {errors.oldPassword && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.oldPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  New Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("newPassword")}
                    type="password"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Enter new password"
                  />
                </div>
                {errors.newPassword && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="font-grotesk mb-1.5 block text-xs font-medium text-neutral-600 sm:mb-2 sm:text-sm">
                  Confirm New Password
                </label>
                <div className="relative">
                  <IconLock
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    size={18}
                  />
                  <input
                    {...register("confirmPassword")}
                    type="password"
                    className="font-grotesk placeholder:font-grotesk w-full rounded-lg border border-gray-300 py-2.5 pr-4 pl-10 text-sm text-neutral-800 transition-all placeholder:text-[12px] placeholder:text-neutral-600 focus:border-transparent focus:ring-2 focus:ring-black sm:py-3 sm:text-base placeholder:sm:text-sm"
                    placeholder="Confirm new password"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="font-grotesk mt-1 text-xs text-red-600 sm:text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="font-helvetica mb-4 text-lg font-semibold text-neutral-800 sm:mb-6 sm:text-xl">
              Payment Information
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="font-grotesk text-xs text-neutral-600 sm:text-sm">
                Manage your payment methods (Coming soon)
              </p>
              <button
                type="button"
                className="font-bebas flex w-fit items-center gap-2 rounded-lg border border-gray-300 px-3 py-1.5 text-xs tracking-wider text-nowrap transition-colors hover:bg-gray-50 sm:px-4 sm:py-2 sm:text-sm"
                disabled
              >
                <IconCreditCard
                  size={14}
                  className="mr-1.5 inline text-neutral-400 sm:mr-2"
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
