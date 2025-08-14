import React from 'react';
import Breadcrumb from './index';
import { PATH_ROUTE } from '@constants/pathRoute';

const BreadcrumbDemo = () => {
  // Ví dụ 1: Breadcrumb cơ bản với navigation
  const basicItems = [
    { label: 'EWH', path: '/' },
    { label: 'Bản tin', path: PATH_ROUTE.news },
    { label: 'Chỉnh sửa bài viết', path: '/news/edit' }
  ];

  // Ví dụ 2: Breadcrumb với custom click handler
  const customItems = [
    { label: 'EWH', path: '/' },
    { label: 'Bản tin', path: PATH_ROUTE.news },
    { label: 'Chỉnh sửa bài viết' } // Không có path, sẽ không click được
  ];

  const handleCustomClick = (item, index) => {
    console.log('Custom click:', item, index);
    // Xử lý logic tùy chỉnh ở đây
  };

  // Ví dụ 3: Breadcrumb với separator tùy chỉnh
  const customSeparatorItems = [
    { label: 'EWH', path: '/' },
    { label: 'Bản tin', path: PATH_ROUTE.news },
    { label: 'Chỉnh sửa bài viết', path: '/news/edit' }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h3>Breadcrumb Demo</h3>
      
      <h4>1. Breadcrumb cơ bản:</h4>
      <Breadcrumb items={basicItems} />
      
      <h4>2. Breadcrumb với custom click handler:</h4>
      <Breadcrumb 
        items={customItems} 
        onItemClick={handleCustomClick}
      />
      
      <h4>3. Breadcrumb với separator tùy chỉnh:</h4>
      <Breadcrumb 
        items={customSeparatorItems} 
        separator="→"
      />
    </div>
  );
};

export default BreadcrumbDemo;
