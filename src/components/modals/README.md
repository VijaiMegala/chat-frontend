# Modal Components

This directory contains reusable modal components built on top of the base `Modal` component.

## Components

### Base Modal
- **`Modal`** - The foundational modal component with enhanced features

### Specialized Modals
- **`CreateChannelModal`** - For creating new channels
- **`BanUserModal`** - For banning users from channels
- **`InviteMemberModal`** - For inviting users to channels
- **`ConfirmationModal`** - For general confirmation dialogs
- **`ChannelMembersModal`** - For managing channel members
- **`UserSearchModal`** - For searching and selecting users

## Usage

### Importing
```jsx
import { 
  Modal, 
  CreateChannelModal, 
  BanUserModal, 
  InviteMemberModal, 
  ConfirmationModal 
} from '../modals';
```

### Basic Modal Usage
```jsx
import { Modal } from '../modals';

const MyComponent = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="My Modal"
      size="md"
      variant="default"
    >
      <p>Modal content goes here</p>
    </Modal>
  );
};
```

### CreateChannelModal Usage
```jsx
import { CreateChannelModal } from '../modals';

const ChannelBrowser = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateChannel = async (formData) => {
    setLoading(true);
    // Your channel creation logic here
    const result = await createChannel(formData);
    if (result.success) {
      setShowCreateModal(false);
    }
    setLoading(false);
  };

  return (
    <CreateChannelModal
      isOpen={showCreateModal}
      onClose={() => setShowCreateModal(false)}
      onSubmit={handleCreateChannel}
      loading={loading}
    />
  );
};
```

### ConfirmationModal Usage
```jsx
import { ConfirmationModal } from '../modals';

const UserManagement = () => {
  const [showBanModal, setShowBanModal] = useState(false);

  const handleBanUser = () => {
    // Your ban logic here
    setShowBanModal(false);
  };

  return (
    <ConfirmationModal
      isOpen={showBanModal}
      onClose={() => setShowBanModal(false)}
      onConfirm={handleBanUser}
      title="Ban User"
      message="Are you sure you want to ban this user? This action cannot be undone."
      confirmText="Ban User"
      variant="warning"
      destructive={true}
    />
  );
};
```

## Modal Props

### Base Modal Props
- **`isOpen`** (boolean) - Controls modal visibility
- **`onClose`** (function) - Called when modal should close
- **`title`** (string, optional) - Modal header title
- **`children`** (node) - Modal content
- **`size`** (string) - Modal size: 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'full'
- **`variant`** (string) - Modal variant: 'default', 'dark', 'success', 'warning', 'error'
- **`showCloseButton`** (boolean) - Show/hide close button
- **`className`** (string) - Additional CSS classes
- **`zIndex`** (number) - Z-index for modal layering
- **`closeOnBackdropClick`** (boolean) - Close on backdrop click
- **`closeOnEscape`** (boolean) - Close on Escape key
- **`showBackdrop`** (boolean) - Show/hide backdrop

### ConfirmationModal Props
- **`title`** (string) - Modal title
- **`message`** (string) - Confirmation message
- **`confirmText`** (string) - Confirm button text
- **`cancelText`** (string) - Cancel button text
- **`variant`** (string) - Modal variant
- **`loading`** (boolean) - Show loading state
- **`destructive`** (boolean) - Use destructive styling

## Features

- **Accessibility** - Proper ARIA labels and keyboard navigation
- **Responsive** - Adapts to different screen sizes
- **Variants** - Multiple visual styles for different use cases
- **Keyboard Support** - Escape key to close
- **Backdrop Click** - Click outside to close
- **Body Scroll Lock** - Prevents background scrolling
- **Loading States** - Built-in loading support
- **Form Handling** - Integrated form state management

## Styling

All modals use Tailwind CSS classes and can be customized through:
- `className` prop for additional styles
- `variant` prop for different color schemes
- `size` prop for different dimensions
- CSS custom properties for advanced customization
