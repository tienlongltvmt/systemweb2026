import React, { useEffect, useState, useRef } from 'react';
import useStyles, { checkViewHeightScroll } from './styles';
import arrowUpWhite from '@assets/icon/arrowUpWhite.svg';
import arrowDownWhite from '@assets/icon/arrowDownWhite.svg';
import arrowDownVioletTable from '@assets/icon/arrowDownVioletTable.svg';
import arrowRightVioletTable from '@assets/icon/arrowRightVioletTable.svg';
import { useSelector, useDispatch } from 'react-redux';
import { updateStatisticalTable } from '@actions/projectDashboard';
const statusProject= {
    draft: 'Bản nháp',
    doing: 'Đang thực hiện',
    completed: 'Hoàn thành',
    closed: 'Đã đóng',
    hold: 'Tạm dừng',
    cancel: 'Hủy',
}
const TableTree= ({cycle, department_ids, listItemShow, setListItemShow})=>{
    const classes = useStyles();
    const tableTreeData= useSelector((state)=> state.projectDashboard.dashboard?.statistical_table);
    const dispatch = useDispatch()
    const scrollBox = useRef(null);
    const [page,setPage] = useState(1)
    const handleScroll = (e)=>{
        const scrollHeight = parseInt(e.target.scrollHeight)

        const heightScrollRef = Math.floor(scrollBox.current?.scrollTop + checkViewHeightScroll())

        const isLoadMore = scrollHeight <= heightScrollRef && heightScrollRef > scrollHeight - 50 ? true : false

        if( isLoadMore && !tableTreeData.last_page){
            setPage(curr => curr + 1)
        }
    }
    useEffect(() => {
        if(page > 1){
            dispatch(updateStatisticalTable({
                params: {
                    filter_conditions: {
                        cycle,
                        department_ids
                    },
                    page: page,
                    limit: 10
                }
            }));
        }
    },[page])
    const addItem= (index)=>{
        let temp = [...listItemShow];
        temp.push(index);
        setListItemShow(temp);
    }
    const removeItem= (index)=>{
        let temp = [...listItemShow];
        const removeIdex= temp.indexOf(index);
        temp.splice(removeIdex, 1);
        setListItemShow(temp);
    }
    return (
        <div className={classes.tableTreeBox}>
            <div className={classes.tableTree}>
                <div className={classes.tableTreeHeader}>
                    <div className={`
                        ${classes.tableTreeItem} ${classes.tableItemProject} ${classes.tableTreeItemHeader}`}
                    >
                        Dự án     
                    </div>
                    <div className={`
                        ${classes.tableTreeItem} ${classes.tableItemStatus} ${classes.tableTreeItemHeader}`}
                    >
                        Trạng thái    
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemDepartment} ${classes.tableTreeItemHeader}`}
                    >
                        Phòng ban
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemTotalWork} ${classes.tableTreeItemHeader}`}
                    >
                        Tổng số công việc  
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemWorkCompleted} ${classes.tableTreeItemHeader}`}
                    >
                        Số công việc hoàn thành  
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemUnfinishedWork} ${classes.tableTreeItemHeader}`}
                    >
                        Số công việc chưa hoàn thành  
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemOverdueWork} ${classes.tableTreeItemHeader}`}
                    >
                        Số công việc quá hạn  
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemCancelWork} ${classes.tableTreeItemHeader}`}
                    >
                        Số công việc đã hủy 
                    </div>
                    <div className={`
                            ${classes.tableTreeItem} ${classes.tableItemRefuseWork} ${classes.tableTreeItemHeader}`}
                    >
                        Số công việc từ chối  
                    </div>
                </div>
                <div className={classes.tableTreeContent} onScroll={handleScroll} ref={scrollBox} style={{paddingBottom: !tableTreeData?.last_page ? 45 : ''}}>
                    {tableTreeData?.data?.length ?
                        tableTreeData.data.map((parentProject, index)=>
                            <div className={classes.tableTreeContentParent}>
                                <div className={`
                                    ${classes.tableTreeItem} ${classes.tableItemProject} ${classes.tableTreeContentItemParent}`}
                                >
                                    {listItemShow.includes(index) ? 
                                        <img src={arrowDownVioletTable} className={classes.tableItemProjectParentIcon} alt=""  onClick={()=> removeItem(index)}/> :
                                        <img src={arrowRightVioletTable} className={classes.tableItemProjectParentIcon} alt=""  onClick={()=> addItem(index)}/>}
                                    <div className={classes.tableItemProjectParent}>{parentProject?.project_name}</div>
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemStatus} ${classes.tableTreeContentItemParent}`}
                                >
                                    {statusProject[parentProject?.project_status]}
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemDepartment} ${classes.tableTreeContentItemParent} ${classes.tableItemDepartmentContent}`}
                                >
                                    {parentProject?.department_name}
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemTotalWork} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.request_count}  
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemWorkCompleted} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.done_request_count} 
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemUnfinishedWork} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.unfinished_request_count}
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemOverdueWork} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.overdue_request_count} 
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemCancelWork} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.cancel_request_count}
                                </div>
                                <div className={`
                                        ${classes.tableTreeItem} ${classes.tableItemRefuseWork} ${classes.tableTreeContentItemParent}`}
                                >
                                    {parentProject?.reject_request_count} 
                                </div>
                                {listItemShow.includes(index) ?parentProject.children_projects?.map((childrenProject)=>
                                    <div className={classes.tableTreeContentChild}>
                                        <div className={`
                                            ${classes.tableTreeItem} ${classes.tableItemProject} ${classes.tableTreeContentItemChild}`}
                                        >
                                            <div className={classes.tableItemProjectChildren}>{childrenProject.project_name}</div>
                                        </div>
                                        <div className={`
                                            ${classes.tableTreeItem} ${classes.tableItemStatus} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {statusProject[childrenProject?.project_status]}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemDepartment} ${classes.tableTreeContentItemChild} ${classes.tableItemDepartmentContent}`}
                                        >
                                            {childrenProject?.department_name}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemTotalWork} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.request_count} 
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemWorkCompleted} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.done_request_count}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemUnfinishedWork} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.unfinished_request_count}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemOverdueWork} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.overdue_request_count}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemCancelWork} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.cancel_request_count}
                                        </div>
                                        <div className={`
                                                ${classes.tableTreeItem} ${classes.tableItemRefuseWork} ${classes.tableTreeContentItemChild}`}
                                        >
                                            {childrenProject?.reject_request_count}
                                        </div>
                                    </div>
                                ) : ''}
                            </div>
                        )  
                        : <div className={classes.tableTreeContentParent} />
                    }
                </div>
                {
                    !tableTreeData?.last_page && 
                    <div className={classes.tableTreeHeaderBottom}>
                        <div className={`
                            ${classes.tableTreeItemHeader}`}
                            style={{ 
                                width:"100%",
                                display: "flex",
                                alignItems: "center",
                                margin: "0px 30px 0px 15px"
                            }}
                        >
                            Cuộn xuống để tải thêm dữ liệu
                        </div>
                    </div>
                }  
            </div>
        </div>
    );
};
export default TableTree;