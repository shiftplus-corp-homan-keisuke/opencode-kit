"use client";

import { useState, useRef } from "react";
import { BoardProvider, useBoardContext } from "@/context/BoardContext";
import { Board, Task } from "@/types";
import Sidebar from "@/components/sidebar/Sidebar";
import SidebarToggle from "@/components/SidebarToggle";
import Navbar from "@/components/navbar/Navbar";
import ProjectBoard from "@/components/board/ProjectBoard";
import Modal from "@/components/Modal";
import BoardModal from "@/components/modals/BoardModal";
import TaskModal from "@/components/modals/TaskModal";
import DeleteModal from "@/components/modals/DeleteModal";

function KanbanApp() {
  const { boards, activeBoard, selectBoard, addBoard, editBoard, deleteBoard, addTask, updateTask, deleteTask } = useBoardContext();

  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [showBoardModal, setShowBoardModal] = useState(false);
  const [boardModalData, setBoardModalData] = useState<Board | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskModalData, setTaskModalData] = useState<Task | null>(null);
  const [taskEditMode, setTaskEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInfo, setDeleteInfo] = useState<{ name: string; isBoard: boolean }>({ name: "", isBoard: false });
  const pendingDeleteTask = useRef<Task | null>(null);

  const handleAddBoard = () => {
    setBoardModalData(null);
    setShowBoardModal(true);
  };

  const handleEditBoard = () => {
    setBoardModalData(activeBoard);
    setShowBoardModal(true);
  };

  const handleBoardModalClose = (board: Board | null) => {
    setShowBoardModal(false);
    if (!board) return;
    if (boardModalData?.name) {
      editBoard(board);
    } else {
      addBoard(board);
    }
  };

  const handleDeleteBoard = () => {
    if (!activeBoard) return;
    setDeleteInfo({ name: activeBoard.name, isBoard: true });
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = (confirmed: boolean) => {
    setShowDeleteModal(false);
    if (confirmed && deleteInfo.isBoard) {
      deleteBoard();
    }
  };

  const handleAddTask = () => {
    setTaskModalData(null);
    setTaskEditMode(false);
    setShowTaskModal(true);
  };

  const handleEditTask = (task: Task) => {
    setTaskModalData(task);
    setTaskEditMode(true);
    setShowTaskModal(true);
  };

  const handleTaskModalClose = (task: Task | null) => {
    setShowTaskModal(false);
    if (!task) return;
    if (taskEditMode) {
      updateTask({ task, columnName: task.status });
    } else {
      addTask(task);
    }
  };

  const handleDeleteTask = (task: Task) => {
    setDeleteInfo({ name: task.title, isBoard: false });
    setShowDeleteModal(true);
    pendingDeleteTask.current = task;
  };

  const handleDeleteTaskConfirm = (confirmed: boolean) => {
    setShowDeleteModal(false);
    if (confirmed && pendingDeleteTask.current) {
      deleteTask(pendingDeleteTask.current);
      pendingDeleteTask.current = null;
    }
  };

  const handleBoardUpdate = (board: Board) => {
    editBoard(board);
  };

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="root-container relative flex overflow-hidden">
        <Sidebar
          boards={boards}
          activeBoard={activeBoard}
          opened={sidebarOpen}
          darkMode={darkMode}
          onSelect={selectBoard}
          onDarkMode={setDarkMode}
          onClose={() => setSidebarOpen(false)}
          onAdd={handleAddBoard}
        />

        <SidebarToggle onOpen={() => setSidebarOpen(true)} />

        <main className={`main flex-1 duration-700 ${sidebarOpen ? "sm:ml-[26rem] lg:ml-[30rem]" : ""}`}>
          <Navbar
            boards={boards}
            activeBoard={activeBoard}
            darkMode={darkMode}
            onBoardSelect={selectBoard}
            onBoardAdd={handleAddBoard}
            onBoardEdit={handleEditBoard}
            onBoardDelete={handleDeleteBoard}
            onTaskAdd={handleAddTask}
          />

          <ProjectBoard
            activeBoard={activeBoard}
            darkMode={darkMode}
            onColumnAdd={handleEditBoard}
            onBoardEdit={handleBoardUpdate}
            onTaskUpdate={updateTask}
            onTaskEdit={handleEditTask}
            onTaskDelete={handleDeleteTask}
          />
        </main>
      </div>

      <Modal open={showBoardModal} onClose={() => setShowBoardModal(false)}>
        <BoardModal
          board={boardModalData || { name: "", columns: [] }}
          darkMode={darkMode}
          onClose={handleBoardModalClose}
        />
      </Modal>

      <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)}>
        {activeBoard && (
          <TaskModal
            task={taskModalData}
            darkMode={darkMode}
            columns={activeBoard.columns}
            editMode={taskEditMode}
            onClose={handleTaskModalClose}
          />
        )}
      </Modal>

      {showDeleteModal && (
        <DeleteModal
          name={deleteInfo.name}
          isBoard={deleteInfo.isBoard}
          darkMode={darkMode}
          onClose={deleteInfo.isBoard ? handleDeleteConfirm : handleDeleteTaskConfirm}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <BoardProvider>
      <KanbanApp />
    </BoardProvider>
  );
}
