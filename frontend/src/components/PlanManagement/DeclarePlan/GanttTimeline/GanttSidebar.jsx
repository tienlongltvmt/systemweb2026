import { ChevronRight, Search, FileText, FolderOpen } from "lucide-react";
import React, { useState } from "react";
import "./index.scss";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import InputSearchComponent from '@commons/InputSearchComponent';

export const GanttSidebar = ({
  tree,
  onToggleNode,
  searchTerm,
  onSearchChange,
}) => {

  const {
          formState: { errors },
          handleSubmit,
          control,
      } = useForm({
          resolver: yupResolver({}),
          defaultValues: {},
      });
  
  const renderTreeItem = (node, level = 0, index = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = node.isExpanded !== false;

    return (
      <div key={node.id} className="tree-item">
        <div
          className="tree-item-header"
          onClick={() => hasChildren && onToggleNode(node.id)}
          style={{ marginLeft: `${level * 15}px`, backgroundColor: level === 1 ? '#F2F6FA' : 'unset' }} 
        >
          <div
            className={`expand-icon ${isExpanded ? "expanded" : ""} ${
              !hasChildren ? "placeholder" : ""
            }`}
          >
            {hasChildren && <ChevronRight size={16} />}
          </div>
          {node.type === "task" &&  <div className="item-icon">
              <FileText size={16} style={{marginRight: 8}} />
            </div>
          }
          <div className={`item-title ${node.type === "group" ? "bold" : ""}`} title={node.title}>
            {node.title}
          </div>
        </div>

        {hasChildren && (
          <div className={`tree-children ${!isExpanded ? "collapsed" : ""}`}>
            {node.children.map((child) => renderTreeItem(child, child?.level))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="gantt-sidebar">
      <div className="sidebar-header">
        <span className="header-text" >Chi tiết kế hoạch/Mục tiêu/Công việc</span>
        <InputSearchComponent
            name='contentSearch'
            error=''
            control={control}
            isNoLabel={true}
            placeholder='Từ khoá tìm kiếm'
            // value={searchParams.searchText}
            // handleOnChange={onChangeTextSearch}
            style={{marginTop: '10px'}}
        />
      </div>

      <div className="sidebar-content">
        {tree.map((node, index) => renderTreeItem(node, node?.level , index))}
      </div>
    </div>
  );
};
