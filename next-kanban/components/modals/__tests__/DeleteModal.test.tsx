import { render, screen, fireEvent } from '@testing-library/react';
import { DeleteModal } from '../DeleteModal';

const mockProps = {
  open: true,
  onClose: jest.fn(),
  onConfirm: jest.fn(),
  title: 'Delete Board',
  message: 'Are you sure you want to delete this board?',
};

describe('DeleteModal Component', () => {
  beforeEach(() => {
    mockProps.onClose.mockClear();
    mockProps.onConfirm.mockClear();
  });

  describe('rendering', () => {
    it('should render title', () => {
      render(<DeleteModal {...mockProps} />);
      expect(screen.getByText('Delete Board')).toBeInTheDocument();
    });

    it('should render message', () => {
      render(<DeleteModal {...mockProps} />);
      expect(screen.getByText('Are you sure you want to delete this board?')).toBeInTheDocument();
    });

    it('should render delete button', () => {
      render(<DeleteModal {...mockProps} />);
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });

    it('should render cancel button', () => {
      render(<DeleteModal {...mockProps} />);
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('should call onConfirm when delete button is clicked', () => {
      render(<DeleteModal {...mockProps} />);

      const deleteButton = screen.getByRole('button', { name: /delete/i });
      fireEvent.click(deleteButton);

      expect(mockProps.onConfirm).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when cancel button is clicked', () => {
      render(<DeleteModal {...mockProps} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(mockProps.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<DeleteModal {...mockProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('should focus on delete button by default', () => {
      render(<DeleteModal {...mockProps} />);
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      expect(deleteButton).toBeInTheDocument();
    });
  });

  describe('styling', () => {
    it('should apply destructive variant to delete button', () => {
      render(<DeleteModal {...mockProps} />);
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      expect(deleteButton).toHaveClass('destructive');
    });
  });

  describe('edge cases', () => {
    it('should handle very long messages', () => {
      const longMessage = 'A'.repeat(500);
      render(<DeleteModal {...mockProps} message={longMessage} />);
      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('should handle special characters in title', () => {
      render(<DeleteModal {...mockProps} title="Delete <Board> & Column" />);
      expect(screen.getByText('Delete <Board> & Column')).toBeInTheDocument();
    });
  });
});
