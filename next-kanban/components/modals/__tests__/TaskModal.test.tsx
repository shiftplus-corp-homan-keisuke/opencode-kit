import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskModal } from '../TaskModal';
import type { Task, Column } from '@/types';

const mockBoard = {
  id: 'board-1',
  name: 'Test Board',
  columns: [
    { id: 'col-1', name: 'Todo', tasks: [] },
    { id: 'col-2', name: 'Doing', tasks: [] },
  ] as Column[],
};

const mockProps = {
  open: true,
  onClose: jest.fn(),
  onSubmit: jest.fn(),
  board: mockBoard,
};

describe('TaskModal Component', () => {
  beforeEach(() => {
    mockProps.onClose.mockClear();
    mockProps.onSubmit.mockClear();
  });

  describe('create mode', () => {
    it('should render in create mode', () => {
      render(<TaskModal {...mockProps} />);
      expect(screen.getByText('Add New Task')).toBeInTheDocument();
    });

    it('should render title input', () => {
      render(<TaskModal {...mockProps} />);
      expect(screen.getByPlaceholderText(/e.g., take coffee break/i)).toBeInTheDocument();
    });

    it('should render description textarea', () => {
      render(<TaskModal {...mockProps} />);
      expect(screen.getByPlaceholderText(/e.g., it's always good to take a break/i)).toBeInTheDocument();
    });

    it('should render status select', () => {
      render(<TaskModal {...mockProps} />);
      expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    });

    it('should submit with valid data', async () => {
      render(<TaskModal {...mockProps} />);

      const titleInput = screen.getByPlaceholderText(/e.g., take coffee break/i);
      await userEvent.type(titleInput, 'New Task');

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockProps.onSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'New Task',
            description: '',
            status: 'Todo',
            subtasks: [],
          })
        );
      });
    });
  });

  describe('edit mode', () => {
    const mockTask: Task = {
      id: 'task-1',
      title: 'Existing Task',
      description: 'Description',
      status: 'Todo',
      subtasks: [
        { title: 'Subtask 1', isCompleted: false },
        { title: 'Subtask 2', isCompleted: true },
      ],
    };

    it('should render in edit mode', () => {
      render(<TaskModal {...mockProps} task={mockTask} />);
      expect(screen.getByText('Edit Task')).toBeInTheDocument();
    });

    it('should populate with existing task data', () => {
      render(<TaskModal {...mockProps} task={mockTask} />);
      expect(screen.getByDisplayValue('Existing Task')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Description')).toBeInTheDocument();
    });

    it('should populate subtasks', () => {
      render(<TaskModal {...mockProps} task={mockTask} />);
      expect(screen.getByDisplayValue('Subtask 1')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Subtask 2')).toBeInTheDocument();
    });
  });

  describe('subtask management', () => {
    it('should add new subtask', async () => {
      render(<TaskModal {...mockProps} />);

      const addButton = screen.getByRole('button', { name: /add new subtask/i });
      fireEvent.click(addButton);

      const inputs = screen.getAllByPlaceholderText(/e.g., make coffee/i);
      expect(inputs).toHaveLength(1);
    });

    it('should remove subtask', () => {
      render(<TaskModal {...mockProps} />);

      const addButton = screen.getByRole('button', { name: /add new subtask/i });
      fireEvent.click(addButton);

      const removeButtons = screen.getAllByRole('button').filter(
        (btn) => btn.querySelector('svg')
      );

      fireEvent.click(removeButtons[0]);

      const inputs = screen.queryAllByPlaceholderText(/e.g., make coffee/i);
      expect(inputs).toHaveLength(0);
    });

    it('should toggle subtask completion', () => {
      const mockTask: Task = {
        id: 'task-1',
        title: 'Task',
        description: '',
        status: 'Todo',
        subtasks: [{ title: 'Subtask', isCompleted: false }],
      };

      render(<TaskModal {...mockProps} task={mockTask} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(checkbox).toBeChecked();
    });
  });

  describe('modal interactions', () => {
    it('should call onClose when cancel is clicked', () => {
      render(<TaskModal {...mockProps} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      expect(mockProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should not submit with empty title', () => {
      render(<TaskModal {...mockProps} />);

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      expect(mockProps.onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('status selection', () => {
    it('should render all column names as status options', () => {
      render(<TaskModal {...mockProps} />);

      expect(screen.getByText('Todo')).toBeInTheDocument();
      expect(screen.getByText('Doing')).toBeInTheDocument();
    });

    it('should update status when option is selected', async () => {
      render(<TaskModal {...mockProps} />);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.change(statusSelect, { target: { value: 'Doing' } });

      expect(statusSelect).toHaveValue('Doing');
    });
  });

  describe('accessibility', () => {
    it('should have required attribute on title input', () => {
      render(<TaskModal {...mockProps} />);
      const titleInput = screen.getByPlaceholderText(/e.g., take coffee break/i);
      expect(titleInput).toBeRequired();
    });

    it('should have proper labels', () => {
      render(<TaskModal {...mockProps} />);
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    });
  });
});
