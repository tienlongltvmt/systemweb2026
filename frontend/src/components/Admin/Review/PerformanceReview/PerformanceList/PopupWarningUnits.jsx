import React from 'react';
import { Dialog } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';

export default function PopupWarningUnits(props) {
    const { open, onClose, data } = props;

    const unreportedUnits = data?.unreportedUnits || [];
    const reportedUnits = data?.reportedUnits || [];

    return (
        <Dialog 
            open={open} 
            onClose={onClose}
            maxWidth={false}
            PaperProps={{
                style: {
                    width: 600,
                    background: 'white',
                    boxShadow: '0px 12px 60px rgba(0, 0, 0, 0.10)',
                    overflow: 'hidden',
                    borderRadius: 20,
                    margin: 0,
                    padding: 0,
                }
            }}
        >
            <div style={{width: '100%', paddingTop: 16, paddingLeft: 20, paddingRight: 20, paddingBottom: 0, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                <div style={{width: '100%', paddingTop: 24, paddingLeft: 24, paddingRight: 24, justifyContent: 'space-between', alignItems: 'center', display: 'flex'}}>
                    <div style={{color: '#151515', fontSize: 24, fontFamily: 'Inter', fontWeight: '600', lineHeight: '28.80px', wordWrap: 'break-word'}}>Thông báo</div>
                    <div style={{width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'}} onClick={onClose}>
                        <CloseIcon style={{fontSize: 30, color: '#151515'}} />
                    </div>
                </div>
                <div style={{width: '100%', paddingLeft: 24, paddingRight: 24, paddingTop: 16, paddingBottom: 16, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex'}}>
                    <div style={{width: '100%', color: '#EE0000', fontSize: 16, fontFamily: 'Inter', fontWeight: '400', lineHeight: '24px', wordWrap: 'break-word'}}>Không thể đánh giá do các đơn vị chưa hoàn thiện báo cáo công việc và chỉ tiêu</div>
                    
                    {unreportedUnits.length > 0 && (
                        <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex'}}>
                            <div style={{width: '100%', color: '#151515', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>Đơn vị/Phòng chưa báo cáo ({unreportedUnits.length})</div>
                            <div style={{width: '100%', maxHeight: 248, overflowY: 'auto', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 8, display: 'flex'}}>
                                {unreportedUnits.map((unit, index) => (
                                    <div key={index} style={{width: '100%', height: 56, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: '#F2F6FA', borderRadius: 12, justifyContent: 'flex-start', alignItems: 'center', gap: 10, display: 'flex'}}>
                                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>{unit.name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {reportedUnits.length > 0 && (
                        <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex'}}>
                            <div style={{width: '100%', color: '#151515', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>Đơn vị/Phòng đã báo cáo ({reportedUnits.length})</div>
                            <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 8, display: 'flex'}}>
                                {reportedUnits.map((unit, index) => {
                                    const isPending = unit.status === 'pending';
                                    const statusBgColor = isPending ? '#FFF0E4' : '#E0F5EB';
                                    const statusTextColor = isPending ? '#EE6300' : '#00882D';
                                    
                                    return (
                                        <div key={index} style={{width: '100%', height: 56, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: '#F2F6FA', borderRadius: 12, justifyContent: 'space-between', alignItems: 'center', display: 'flex'}}>
                                            <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>{unit.name}</div>
                                            <div style={{paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, background: statusBgColor, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 10, display: 'flex'}}>
                                                <div style={{color: statusTextColor, fontSize: 14, fontFamily: 'Inter', fontWeight: '400', lineHeight: '21px', wordWrap: 'break-word'}}>{unit.statusLabel}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
                <div style={{width: '100%', paddingTop: 16, paddingBottom: 24, paddingLeft: 24, paddingRight: 24, justifyContent: 'center', alignItems: 'center', gap: 10, display: 'flex'}}>
                    <div onClick={onClose} style={{width: 180, height: 44, paddingLeft: 24, paddingRight: 24, paddingTop: 8, paddingBottom: 8, borderRadius: 50, border: '1px solid #005FAF', justifyContent: 'center', alignItems: 'center', gap: 12, display: 'flex', cursor: 'pointer'}}>
                        <div style={{textAlign: 'right', color: '#005FAF', fontSize: 16, fontFamily: 'Inter', fontWeight: '500', lineHeight: '24px', wordWrap: 'break-word'}}>Đóng</div>
                    </div>
                </div>
            </div>
        </Dialog>
    );
}
