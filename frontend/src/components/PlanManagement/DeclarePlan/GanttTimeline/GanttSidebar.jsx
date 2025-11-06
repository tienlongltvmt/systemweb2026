import { ChevronRight, Search, FileText, FolderOpen } from "lucide-react";
import React, { useState } from "react";
import "./index.scss";

export const GanttSidebar = ({
  tree,
  onToggleNode,
  searchTerm,
  onSearchChange,
}) => {
  const renderTreeItem = (node, level = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = node.isExpanded !== false;

    return (
      <div key={node.id} className="tree-item">
        <div
          className="tree-item-header"
          onClick={() => hasChildren && onToggleNode(node.id)}
          style={{ paddingLeft: `${level * 12 + 12}px` }}
        >
          <div
            className={`expand-icon ${isExpanded ? "expanded" : ""} ${
              !hasChildren ? "placeholder" : ""
            }`}
          >
            {hasChildren && <ChevronRight size={16} />}
          </div>
          <div className="item-icon">
            {node.type === "group" ? (
              <FolderOpen size={16} />
            ) : (
              <FileText size={16} />
            )}
          </div>
          <div className={`item-title ${node.type === "group" ? "bold" : ""}`}>
            {node.title}
          </div>
        </div>

        {hasChildren && (
          <div className={`tree-children ${!isExpanded ? "collapsed" : ""}`}>
            {node.children.map((child) => renderTreeItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="gantt-sidebar">
      <div className="sidebar-header">
        <span >Chi tiết kế hoạch/Mục tiêu/Công việc</span>
        <div className="search-box">
          <Search size={16} style={{ color: "hsl(var(--muted-foreground))" }} />
          <input
            type="text"
            placeholder="Tìm kiếm"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="sidebar-content">
        {tree.map((node) => renderTreeItem(node))}
      </div>
    </div>
  );
};
