import { ChevronRight, Search, FileText, FolderOpen } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import './index.scss';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import InputSearchComponent from '@commons/InputSearchComponent';
import moment from 'moment';
import { Tooltip } from '@material-ui/core';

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
          defaultValues: {
              contentSearch: searchTerm || '',
          },
      });

  const renderTreeItem = (node, level = 0, index = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = node.isExpanded !== false;
    const textRef = useRef(null);
    const [showTooltip, setShowTooltip] = useState(false);

    // Format dates cho level >= 2 (cấp 3 trở đi)
    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      return moment(dateStr).format('DD/MM/YYYY');
    };

    const showDates = level >= 2;
    // Luôn ưu tiên hiển thị date_assigned từ API thay vì startDate (có thể bị clamp)
    const displayStartDate = showDates && node.task 
      ? (node.task.date_assigned || node.task.startDate)
      : '';
    const dateRange = showDates && node.task 
      ? `${formatDate(displayStartDate)} - ${formatDate(node.task.endDate)}`
      : '';

    // Xử lý hiển thị text cho level >= 2 (tasks)
    const getDisplayText = () => {
      if (level >= 2 && node.task?.assignee) {
        return node.task.assignee; // "Tên công việc - Tên người thực hiện"
      }
      return node.title;
    };

    const displayText = getDisplayText();

    // Tooltip cho level >= 2: "Tên công việc full - Mã công việc - Tên người thực hiện"
    const getTooltipText = () => {
      if (level >= 2 && node.task?.assignee && node.title) {
        // node.title = "Mã công việc - Tên công việc"
        // node.task.assignee = "Tên công việc - Tên người thực hiện"
        // Extract mã công việc từ title
        const workCode = node.title.split(' - ')[0]; // Lấy mã công việc
        return `${displayText} - ${workCode}`;
      }
      return displayText;
    };

    const tooltipText = getTooltipText();

    // Check xem text có bị overflow không
    useEffect(() => {
      if (textRef.current) {
        const isOverflowing = textRef.current.scrollWidth > textRef.current.clientWidth;
        setShowTooltip(isOverflowing);
      }
    }, [displayText]);

    const content = (
      <div 
        ref={textRef}
        className={`item-title ${node.type === 'group' ? 'bold' : ''}`} 
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: showDates ? '0 1 auto' : 1
        }}
      >
        {displayText}
      </div>
    );

    return (
      <div key={node.id} className="tree-item">
        <div
          className="tree-item-header"
          onClick={() => hasChildren && onToggleNode(node.id)}
          style={{ 
            marginLeft: `${level * 15}px`, 
            backgroundColor: level === 0 ? '#F2F6FA' : 'unset',
            borderRadius: level === 0 ? '12px' : '0',
            padding: level === 0 ? '12px' : '15px 0 15px 12px'
          }} 
        >
          <div
            className={`expand-icon ${isExpanded ? 'expanded' : ''} ${
              !hasChildren ? 'placeholder' : ''
            }`}
          >
            {hasChildren && <ChevronRight size={16} />}
          </div>
          {node.type === 'task' &&  <div className="item-icon">
              <FileText size={16} style={{marginRight: 8}} />
            </div>
          }
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            flex: 1,
            overflow: 'hidden',
            gap: '8px'
          }}>
            <div 
              ref={textRef}
              className={`item-title ${node.type === 'group' ? 'bold' : ''}`} 
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: showDates ? '0 1 auto' : 1
              }}
              title={showTooltip ? tooltipText : ''}
            >
              {displayText}
            </div>
            {showDates && dateRange && (
              <div style={{ 
                fontSize: '11px', 
                color: '#677383',
                fontStyle: 'italic',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
              title={dateRange}
              >
                ({dateRange})
              </div>
            )}
          </div>
        </div>

        {hasChildren && (
          <div className={`tree-children ${!isExpanded ? 'collapsed' : ''}`}>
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
            value={searchTerm || ''}
            setValue={(val) => onSearchChange && onSearchChange(val)}
            handleOnChange={(val) => onSearchChange && onSearchChange(val)}
            style={{marginTop: '10px'}}
        />
      </div>

      <div className="sidebar-content">
        {tree.map((node, index) => renderTreeItem(node, node?.level , index))}
      </div>
    </div>
  );
};
