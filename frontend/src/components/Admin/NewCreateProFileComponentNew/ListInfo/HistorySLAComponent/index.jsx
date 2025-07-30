import React, { useState, useEffect } from 'react';
import { PageComponent, TableCellIcon } from '@helpers';
import useStyles from './styles';
import { useSelector } from 'react-redux';
import { colums, nameColumns } from './colums';
import TableConfiguration from '@components/Admin/configuration/TableConfiGuration';
import { TableCell, TableRow, Box } from '@material-ui/core';
import { convertDateStringToLocal } from '@constants/shared';
import { getUserInfoAruze } from '@commons/storage';
import GroupButton from '@helpers/GroupButton';
import noDataSLA from '@assets/icon/noDataSLA.svg';

const HistorySLAComponent = (props) => {
  const classes = useStyles();
  const {handleButtonApproveHistorySLA,handleButtonRejectHistorySLA
  } = props;
  const [selected, setSelected] = React.useState([]);
  const userInfo = getUserInfoAruze();
  const { ButtonOutLine } = GroupButton;
  const isShowApproveRejecSLA = (data) => {
    if(data == 'refuse' || data == 'app') return false;
    return true
  }
  const styleCustomOutlineApprove = {
    button: {
        padding: '10px 10px !important',
        border: '1px solid #007FFF',
        width: 120,
        height: 30,
        marginLeft: 0,
    },
    title: {
        color: '#007FFF',
    },
  };
  const styleCustomOutlineReject = {
    button: {
        padding: '10px 10px !important',
        border: '1px solid #EB5757',
        width: 120,
        height: 30,
        marginLeft: 10,
    },
    title: {
        color: '#EB5757',
    },
  };
  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const {DATA = {}} = dataWorkDetailNewV2;
  const { DATA : dataNew ={}} = DATA;

  const dataRow = dataNew.offer_list;
 
  const tableRow = (item, isItemSelected, labelId, handleClick) => {
  
      return (
      <TableRow
        className={classes.TableRowData}
        hover
        onClick={(event) => handleClick(event, item.id)}
        role="checkbox"
        aria-checked={isItemSelected}
        tabIndex={-1}
        selected={isItemSelected}
      >
        <TableCell align="left" style={{ padding: 0 }}>
            {convertDateStringToLocal(item.recommend_date) || false}
        </TableCell>
        <TableCell align="left">{item.user_id.name || false}</TableCell>
        <TableCell align="left">{item.app_user_id.name || false}</TableCell>
        <TableCell align="left">
          {convertDateStringToLocal(item.old_deadline_date) || false}
        </TableCell>
        <TableCell align="left">{item.request_sla || false}</TableCell>
        <TableCell align="left">{convertDateStringToLocal(item.deadline_date) || false}
        </TableCell>
        <TableCell align="left">{item.recommend_sla || false}
        </TableCell>
        <TableCell align="left">
           {item.name || false}
        </TableCell>
        <TableCell align="left">
           {item.reason_reject || false}
        </TableCell>
        <TableCell align="left">
          <TableCellIcon isShowWithCode={true} contentCell="Trạng thái" propsStatus={{ ...item.state}} isStatusCell/>
        </TableCell>
        <TableCell align="left" style={{ position: 'sticky', right: 0, background: '#FFFF' }}>        
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:4}}>
          {
            item?.button?.length > 0 && item.button.map((ele)=>{
              return (
                  <ButtonOutLine
                 title={ele === 'refuse' ? 'Từ chối ' : "Phê duyệt"}
                 styleCustom={renderStyle(ele)}
                 onClick={() => handleActionNew(ele,item.id)}
             />
              )
            })
          }
          </div>
        </TableCell>
      </TableRow>
    );
  };
  const renderStyle = (code) => {
    if(code === 'refuse') return styleCustomOutlineReject
    return styleCustomOutlineApprove
  }
  const handleActionNew = (code,id) => {
    if(code === 'refuse') return handleButtonRejectHistorySLA(id);
    return handleButtonApproveHistorySLA(id);
  }
  return (
    <>
     {dataRow && dataRow.length > 0 ? 
       <div>
         <TableConfiguration
           hasCheckBox={false}
           dataTable={dataRow}
           columns={colums}
           nameColumns={nameColumns}
           tableRow={tableRow}
           selected={selected}
           setSelected={setSelected}
           isShowPaging={false}
         /> 
       </div> : 
      <div className={classes.noDataBox}>
           <img src={noDataSLA} className={classes.noData} alt="" /> 
           <div className={classes.noDataText}>Chưa có đề xuất nào</div>
      </div>
      }
    </>
  );
};

export default HistorySLAComponent;
