export default function UserDropdown() {
  return (
    <div className="app-card absolute right-0 z-20 mt-2 w-60 text-body-sm text-text-primary">
      <div className="border-b border-border-subtle px-4 py-2">
        <p className="font-bold">Hydon Precious</p>
        <p className="text-caption text-text-muted">hydonprecious@email.com</p>
        <button className="mt-1 text-caption text-action-strong hover:text-action-hover">
          Upgrade to premium
        </button>
      </div>
      <ul className="divide-y">
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">My Profile</li>
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">Switch to Buyer</li>
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">Auctioned Works</li>
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">Payment Information</li>
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">Settings</li>
        <li className="cursor-pointer p-2 hover:bg-surface-subtle">Help</li>
        <li className="cursor-pointer p-2 text-status-danger hover:bg-surface-subtle">
          Sign Out
        </li>
      </ul>
    </div>
  );
}
  