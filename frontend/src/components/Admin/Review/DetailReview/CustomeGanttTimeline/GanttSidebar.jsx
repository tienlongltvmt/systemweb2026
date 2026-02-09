import { ChevronRight, FileText } from 'lucide-react';
import React from 'react';
import './index.scss';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import InputSearchComponent from '@commons/InputSearchComponent';
import moment from 'moment';

export const GanttSidebar = ({
  tree,
  onToggleNode,
  searchTerm,
  onSearchChange,
  sidebarContentRef, // Ref để sync scroll với gantt-body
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

    // Format dates cho level >= 2 (cấp 3 trở đi)
    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      return moment(dateStr).format('DD/MM');
    };

    const showDates = level >= 2;
    const dateRange = showDates && node.task 
      ? `${formatDate(node.task.startDate)} - ${formatDate(node.task.endDate)}`
      : '';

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
              className={`item-title ${node.type === 'group' ? 'bold' : ''}`} 
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: showDates ? '0 1 auto' : 1
              }}
              title={showDates ? `${node.title} (${dateRange})` : node.title}
            >
              {node.title}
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

      <div className="sidebar-content" ref={sidebarContentRef}>
        {tree.map((node, index) => renderTreeItem(node, node?.level , index))}
      </div>
    </div>
  );
};
