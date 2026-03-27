"use client";

import { useEffect, useState } from "react";
import { useBoardStore } from "@/store/boardStore";
import { Task, BoardData } from "@/types";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import ProjectBoard from "@/components/ProjectBoard";
import BoardModal from "@/components/modals/BoardModal";
import TaskModal from "@/components/modals/TaskModal";
import ViewTaskModal from "@/components/modals/ViewTaskModal";
import DeleteModal from "@/components/modals/DeleteModal";

export default function Home() {
  const {
    boards,
    darkMode,
    isSidebarOpen,
    isLoaded,
    setBoards,
    getActiveBoard,
    deleteBoard,
    deleteTask,
    setLoaded,
  } = useBoardStore();

  const [boardModalOpen, setBoardModalOpen] = useState(false);
  const [editBoardMode, setEditBoardMode] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editTaskMode, setEditTaskMode] = useState(false);
  const [viewTaskModalOpen, setViewTaskModalOpen] = useState(false);
  const [deleteBoardModalOpen, setDeleteBoardModalOpen] = useState(false);
  const [deleteTaskModalOpen, setDeleteTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const activeBoard = getActiveBoard();

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const loadInitialData = async () => {
      if (boards.length === 0) {
        try {
          const response = await fetch("/data.json");
          const data: BoardData = await response.json();
          setBoards(data.boards);
        } catch (error) {
          console.error("Failed to load initial data:", error);
        }
      }
      setLoaded();
    };

    loadInitialData();
  }, [boards.length, setBoards, setLoaded]);

  const handleAddBoard = () => {
    setEditBoardMode(false);
    setBoardModalOpen(true);
  };

  const handleEditBoard = () => {
    setEditBoardMode(true);
    setBoardModalOpen(true);
  };

  const handleDeleteBoard = () => {
    setDeleteBoardModalOpen(true);
  };

  const handleAddTask = () => {
    setEditTaskMode(false);
    setSelectedTask(null);
    setTaskModalOpen(true);
  };

  const handleViewTask = (task: Task) => {
    setSelectedTask(task);
    setViewTaskModalOpen(true);
  };

  const handleEditTask = () => {
    setEditTaskMode(true);
    setTaskModalOpen(true);
  };

  const handleDeleteTask = () => {
    setDeleteTaskModalOpen(true);
  };

  const confirmDeleteBoard = () => {
    deleteBoard();
  };

  const confirmDeleteTask = () => {
    if (selectedTask) {
      deleteTask(selectedTask);
      setSelectedTask(null);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-grey-light dark:bg-grey-vdark">
        <div className="text-lg font-bold text-grey-medium">Loading...</div>
      </div>
    );
  }

  return (
    <div
      className={`root-container relative flex overflow-hidden ${
        darkMode ? "dark" : ""
      }`}
    >
      <Sidebar onAddBoard={handleAddBoard} />

      <main
        className={`main flex-1 duration-700 ${
          isSidebarOpen ? "sm:ml-[26rem] lg:ml-[30rem]" : ""
        }`}
      >
        <Navbar
          onAddBoard={handleAddBoard}
          onEditBoard={handleEditBoard}
          onDeleteBoard={handleDeleteBoard}
          onAddTask={handleAddTask}
        />

        <ProjectBoard
          onAddColumn={handleEditBoard}
          onViewTask={handleViewTask}
        />
      </main>

      {/* Modals */}
      <BoardModal
        isOpen={boardModalOpen}
        onClose={() => setBoardModalOpen(false)}
        board={editBoardMode ? activeBoard : null}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        task={editTaskMode ? selectedTask : null}
        columns={activeBoard?.columns || []}
      />

      <ViewTaskModal
        isOpen={viewTaskModalOpen}
        onClose={() => setViewTaskModalOpen(false)}
        task={selectedTask}
        columns={activeBoard?.columns || []}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
      />

      <DeleteModal
        isOpen={deleteBoardModalOpen}
        onClose={() => setDeleteBoardModalOpen(false)}
        name={activeBoard?.name || ""}
        isBoard={true}
        onConfirm={confirmDeleteBoard}
      />

      <DeleteModal
        isOpen={deleteTaskModalOpen}
        onClose={() => setDeleteTaskModalOpen(false)}
        name={selectedTask?.title || ""}
        isBoard={false}
        onConfirm={confirmDeleteTask}
      />
    </div>
  );
}
