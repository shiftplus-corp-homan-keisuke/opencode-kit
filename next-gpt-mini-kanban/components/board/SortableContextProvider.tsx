"use client";
import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

type Props = { id: string; children: React.ReactNode };

export default function SortableContextProvider({ id, children }: Props) {
  return <SortableContext id={id} strategy={verticalListSortingStrategy}>{children}</SortableContext>;
}
