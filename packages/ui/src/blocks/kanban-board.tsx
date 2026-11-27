"use client";

import * as React from "react";
import { Avatar } from "../components/avatar";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "../components/card";
import { Kanban, type KanbanColumn } from "../components/kanban";
import { PlusIcon } from "../lib/icons";

const initialColumns: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", tone: "neutral", cards: [
    { id: "task-1", title: "Map onboarding flow", description: "Outline the first-run experience.", footer: <Badge size="sm">Design</Badge> },
    { id: "task-2", title: "Audit empty states", description: "Review key screens for new users.", footer: <Badge size="sm" tone="brand">Product</Badge> },
  ] },
  { id: "progress", title: "In progress", tone: "brand", cards: [
    { id: "task-3", title: "Build account settings", description: "Profile and notification preferences.", footer: <Avatar name="Ada Lovelace" size="xs" /> },
  ] },
  { id: "review", title: "In review", tone: "warning", cards: [
    { id: "task-4", title: "Update navigation", description: "Test the mobile sidebar behavior.", footer: <Badge size="sm" tone="warning">Review</Badge> },
  ] },
  { id: "done", title: "Done", tone: "success", cards: [
    { id: "task-5", title: "Set up project tokens", description: "Theme colors and spacing are ready.", footer: <Badge size="sm" tone="success">Merged</Badge> },
  ] },
];

/** A compact project board with keyboard accessible drag-and-drop cards. */
export function KanbanBoardBlock() {
  const [columns, setColumns] = React.useState(initialColumns);
  const [nextTask, setNextTask] = React.useState(6);
  const taskCount = columns.reduce((total, column) => total + column.cards.length, 0);

  function addTask() {
    const card = { id: `task-${nextTask}`, title: `New task ${nextTask}`, description: "Add a short task description.", footer: <Badge size="sm">New</Badge> };
    setColumns((current) => current.map((column) => column.id === "backlog" ? { ...column, cards: [...column.cards, card] } : column));
    setNextTask((value) => value + 1);
  }

  return (
    <main className="min-h-dvh bg-sunken p-4 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1"><p className="text-sm font-medium text-brand-text">Workspace / Product</p><h1 className="text-3xl font-bold tracking-tight">Sprint board</h1><p className="text-muted">Plan, track, and move work across your team.</p></div>
          <Button onClick={addTask} leftIcon={<PlusIcon />}>Add task</Button>
        </header>
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div><CardTitle as="h2">Product sprint</CardTitle><CardDescription>{taskCount} tasks · Updated just now</CardDescription></div>
            <div className="flex -space-x-2"><Avatar name="Ada Lovelace" size="sm" className="ring-2 ring-surface" /><Avatar name="Grace Hopper" size="sm" className="ring-2 ring-surface" /><Avatar name="Alan Turing" size="sm" className="ring-2 ring-surface" /></div>
          </CardHeader>
        </Card>
        <Kanban columns={columns} onColumnsChange={setColumns} aria-label="Product sprint board" />
        <p className="text-xs text-muted">Drag cards to move them. Keyboard: focus a card, press Space, use arrow keys, then Space to drop.</p>
      </div>
    </main>
  );
}
