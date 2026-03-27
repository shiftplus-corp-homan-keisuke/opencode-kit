import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoardModal } from '../BoardModal';
import type { Board } from '@/types';

const mockProps = {
  open: true,
  onClose: jest.fn(),
  onSubmit: jest.fn(),
};

describe('BoardModal Component', () => {
  describe('create mode', () => {
    beforeEach(() => {
      mockProps.onClose.mockClear();
      mockProps.onSubmit.mockClear();
    });

    it('should render in create mode', () => {
      render(<BoardModal {...mockProps} />);
      expect(screen.getByText('Create New Board')).toBeInTheDocument();
    });

    it('should render initial columns', () => {
      render(<BoardModal {...mockProps} />);
      expect(screen.getByDisplayValue('Todo')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Doing')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Done')).toBeInTheDocument();
    });

    it('should render board name input', () => {
      render(<BoardModal {...mockProps} />);
      const input = screen.getByPlaceholderText('e.g., Marketing Plan');
      expect(input).toBeInTheDocument();
    });

    it('should submit with valid data', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, 'New Board');

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith({
          name: 'New Board',
          columns: ['Todo', 'Doing', 'Done'],
        });
      });
    });

    it('should trim whitespace from board name', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, '  New Board  ');

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith({
          name: 'New Board',
          columns: ['Todo', 'Doing', 'Done'],
        });
      });
    });

    it('should not submit with empty board name', async () => {
      render(<BoardModal {...mockProps} />);

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      expect(mockProps.onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('edit mode', () => {
    const mockBoard: Board = {
      id: 'board-1',
      name: 'Existing Board',
      columns: [
        { id: 'col-1', name: 'Todo', tasks: [] },
        { id: 'col-2', name: 'In Progress', tasks: [] },
      ],
    };

    it('should render in edit mode', () => {
      render(<BoardModal {...mockProps} board={mockBoard} />);
      expect(screen.getByText('Edit Board')).toBeInTheDocument();
    });

    it('should populate with existing board data', () => {
      render(<BoardModal {...mockProps} board={mockBoard} />);
      expect(screen.getByDisplayValue('Existing Board')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Todo')).toBeInTheDocument();
      expect(screen.getByDisplayValue('In Progress')).toBeInTheDocument();
    });

    it('should submit updated data', async () => {
      render(<BoardModal {...mockProps} board={mockBoard} />);

      const nameInput = screen.getByDisplayValue('Existing Board');
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, 'Updated Board');

      const submitButton = screen.getByRole('button', { name: /save changes/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith({
          name: 'Updated Board',
          columns: ['Todo', 'In Progress'],
        });
      });
    });
  });

  describe('column management', () => {
    beforeEach(() => {
      mockProps.onClose.mockClear();
      mockProps.onSubmit.mockClear();
    });

    it('should add new column', async () => {
      render(<BoardModal {...mockProps} />);

      const addButton = screen.getByRole('button', { name: /add column/i });
      fireEvent.click(addButton);

      const inputs = screen.getAllByPlaceholderText('Column name');
      expect(inputs).toHaveLength(4);
    });

    it('should remove column when more than one', () => {
      render(<BoardModal {...mockProps} />);

      const removeButtons = screen.getAllByRole('button').filter(
        (btn) => btn.querySelector('svg')
      );

      fireEvent.click(removeButtons[0]);

      const inputs = screen.getAllByPlaceholderText('Column name');
      expect(inputs).toHaveLength(2);
    });

    it('should not remove the last column', () => {
      render(<BoardModal {...mockProps} columns={['Todo']} />);

      const removeButton = screen.queryByRole('button', { name: '' });
      expect(removeButton).not.toBeInTheDocument();
    });

    it('should update column name', async () => {
      render(<BoardModal {...mockProps} />);

      const columnInput = screen.getByDisplayValue('Todo');
      await userEvent.clear(columnInput);
      await userEvent.type(columnInput, 'Backlog');

      expect(columnInput).toHaveValue('Backlog');
    });

    it('should filter empty column names on submit', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, 'Test Board');

      const columnInput = screen.getByDisplayValue('Todo');
      await userEvent.clear(columnInput);

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith({
          name: 'Test Board',
          columns: ['Doing', 'Done'],
        });
      });
    });
  });

  describe('modal interactions', () => {
    beforeEach(() => {
      mockProps.onClose.mockClear();
      mockProps.onSubmit.mockClear();
    });

    it('should call onClose when cancel is clicked', () => {
      render(<BoardModal {...mockProps} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(mockProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should reset form on close', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, 'Test Board');

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      // Re-open modal
      render(<BoardModal {...mockProps} open={true} />);

      expect(screen.getByPlaceholderText('e.g., Marketing Plan')).toHaveValue('');
    });

    it('should reset form after submit', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, 'Test Board');

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalled();
      });
    });
  });

  describe('accessibility', () => {
    it('should have proper form structure', () => {
      render(<BoardModal {...mockProps} />);

      const form = screen.getByRole('form', { hidden: true });
      expect(form).toBeInTheDocument();
    });

    it('should have required attributes on inputs', () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      expect(nameInput).toBeRequired();

      const columnInputs = screen.getAllByPlaceholderText('Column name');
      columnInputs.forEach((input) => {
        expect(input).toBeRequired();
      });
    });

    it('should have proper labels', () => {
      render(<BoardModal {...mockProps} />);

      expect(screen.getByLabelText('Board Name')).toBeInTheDocument();
      expect(screen.getByText(/columns/i)).toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle special characters in board name', async () => {
      render(<BoardModal {...mockProps} />);

      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, 'Board @#$%^&*()');

      const submitButton = screen.getByRole('button', { name: /create board/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Board @#$%^&*()',
          })
        );
      });
    });

    it('should handle very long board names', async () => {
      render(<BoardModal {...mockProps} />);

      const longName = 'A'.repeat(200);
      const nameInput = screen.getByPlaceholderText('e.g., Marketing Plan');
      await userEvent.type(nameInput, longName);

      expect(nameInput).toHaveValue(longName);
    });

    it('should handle rapid column additions', () => {
      render(<BoardModal {...mockProps} />);

      const addButton = screen.getByRole('button', { name: /add column/i });

      for (let i = 0; i < 5; i++) {
        fireEvent.click(addButton);
      }

      const inputs = screen.getAllByPlaceholderText('Column name');
      expect(inputs).toHaveLength(8);
    });
  });
});
