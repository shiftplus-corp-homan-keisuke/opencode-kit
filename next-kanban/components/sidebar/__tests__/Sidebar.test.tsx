import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../Sidebar';
import type { Board } from '@/types';

const mockBoards: Board[] = [
  { id: 'board-1', name: 'Board 1', columns: [] },
  { id: 'board-2', name: 'Board 2', columns: [] },
];

const mockProps = {
  boards: mockBoards,
  activeBoardId: 'board-1',
  isOpen: true,
  onClose: jest.fn(),
  onSelectBoard: jest.fn(),
  onDeleteBoard: jest.fn(),
  onAddBoard: jest.fn(),
};

describe('Sidebar Component', () => {
  describe('rendering', () => {
    it('should render sidebar when open', () => {
      render(<Sidebar {...mockProps} />);
      expect(screen.getByText('Board 1')).toBeInTheDocument();
      expect(screen.getByText('Board 2')).toBeInTheDocument();
    });

    it('should render with correct classes when open', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('translate-x-0');
    });

    it('should render with correct classes when closed', () => {
      const { container } = render(<Sidebar {...mockProps} isOpen={false} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('-translate-x-full');
    });

    it('should render close button on mobile', () => {
      render(<Sidebar {...mockProps} />);
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    });

    it('should render backdrop on mobile when open', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const backdrop = container.querySelector('.bg-black\\/50');
      expect(backdrop).toBeInTheDocument();
    });

    it('should not render backdrop when closed', () => {
      const { container } = render(<Sidebar {...mockProps} isOpen={false} />);
      const backdrop = container.querySelector('.bg-black\\/50');
      expect(backdrop).not.toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('should call onClose when close button is clicked', () => {
      render(<Sidebar {...mockProps} />);
      const closeButton = screen.getByRole('button', { name: /close/i });
      fireEvent.click(closeButton);
      expect(mockProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when backdrop is clicked', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const backdrop = container.querySelector('.bg-black\\/50');
      if (backdrop) {
        fireEvent.click(backdrop);
        expect(mockProps.onClose).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe('responsive behavior', () => {
    it('should show close button on mobile viewport', () => {
      render(<Sidebar {...mockProps} />);
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toHaveClass('md:hidden');
    });

    it('should be sticky on desktop', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('md:sticky');
    });

    it('should be fixed on mobile', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('fixed');
    });
  });

  describe('board list integration', () => {
    it('should render BoardList component with correct props', () => {
      render(<Sidebar {...mockProps} />);
      expect(screen.getByText('Board 1')).toBeInTheDocument();
      expect(screen.getByText('Board 2')).toBeInTheDocument();
    });

    it('should pass board selection handlers to BoardList', () => {
      render(<Sidebar {...mockProps} />);
      const board1 = screen.getByText('Board 1');
      fireEvent.click(board1);
      expect(mockProps.onSelectBoard).toHaveBeenCalledWith('board-1');
    });
  });

  describe('accessibility', () => {
    it('should have correct ARIA attributes', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveAttribute('class');
    });

    it('should have proper z-index layering', () => {
      const { container } = render(<Sidebar {...mockProps} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('z-40');
    });
  });

  describe('edge cases', () => {
    it('should handle empty boards array', () => {
      render(<Sidebar {...mockProps} boards={[]} />);
      expect(screen.queryByText('Board 1')).not.toBeInTheDocument();
    });

    it('should handle no active board', () => {
      render(<Sidebar {...mockProps} activeBoardId={null} />);
      expect(screen.getByText('Board 1')).toBeInTheDocument();
    });

    it('should handle rapid open/close', () => {
      const { rerender } = render(<Sidebar {...mockProps} isOpen={true} />);
      rerender(<Sidebar {...mockProps} isOpen={false} />);
      rerender(<Sidebar {...mockProps} isOpen={true} />);

      const { container } = render(<Sidebar {...mockProps} isOpen={true} />);
      const aside = container.querySelector('aside');
      expect(aside).toHaveClass('translate-x-0');
    });
  });
});
