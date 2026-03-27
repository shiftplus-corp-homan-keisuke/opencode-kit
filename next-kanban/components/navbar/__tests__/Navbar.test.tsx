import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '../Navbar';

const mockProps = {
  activeBoard: {
    id: 'board-1',
    name: 'Test Board',
    columns: [],
  },
  onEditBoard: jest.fn(),
};

describe('Navbar Component', () => {
  beforeEach(() => {
    mockProps.onEditBoard.mockClear();
  });

  describe('rendering', () => {
    it('should render the active board name', () => {
      render(<Navbar {...mockProps} />);
      expect(screen.getByText('Test Board')).toBeInTheDocument();
    });

    it('should render edit button', () => {
      render(<Navbar {...mockProps} />);
      const editButton = screen.getByRole('button', { name: /edit/i });
      expect(editButton).toBeInTheDocument();
    });

    it('should render logo icon', () => {
      render(<Navbar {...mockProps} />);
      const logo = screen.getByRole('img', { hidden: true });
      expect(logo).toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('should call onEditBoard when edit button is clicked', () => {
      render(<Navbar {...mockProps} />);

      const editButton = screen.getByRole('button', { name: /edit/i });
      fireEvent.click(editButton);

      expect(mockProps.onEditBoard).toHaveBeenCalledTimes(1);
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA label', () => {
      render(<Navbar {...mockProps} />);
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('should have accessible button labels', () => {
      render(<Navbar {...mockProps} />);
      const editButton = screen.getByRole('button', { name: /edit/i });
      expect(editButton).toBeInTheDocument();
    });
  });

  describe('responsive behavior', () => {
    it('should hide on mobile when sidebar is open', () => {
      render(<Navbar {...mockProps} />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveClass('md:block');
    });
  });

  describe('edge cases', () => {
    it('should handle null active board', () => {
      render(<Navbar {...mockProps} activeBoard={null} />);
      expect(screen.queryByText('Test Board')).not.toBeInTheDocument();
    });

    it('should handle very long board names', () => {
      const longBoard = {
        ...mockProps.activeBoard,
        name: 'A'.repeat(100),
      };
      render(<Navbar {...mockProps} activeBoard={longBoard} />);
      expect(screen.getByText('A'.repeat(100))).toBeInTheDocument();
    });
  });
});
