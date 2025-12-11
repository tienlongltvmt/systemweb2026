import React from 'react';
import { Dialog } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { showPlanStatus } from '@commons/utils';

export default function PopupWarnWorkReportDepartment(props) {
    const { open, onClose, data } = props;

    const unCompletedEmploy = data?.unCompletedEmploy || [];
    const completedEmploy = data?.completedEmploy || [];
    const isChildDepartmentSummary = data?.isChildDepartmentSummary;

    // Text hiển thị tuỳ theo nguồn dữ liệu:
    // - isChildDepartmentSummary = true  => dữ liệu từ child_department_report_summary (ĐƠN VỊ)
    // - isChildDepartmentSummary = false => dữ liệu từ employee_reports_summary (NHÂN VIÊN)
    const mainWarningText = isChildDepartmentSummary
        ? 'Không thể tạo báo cáo đơn vị cha do báo cáo đơn vị con chưa tạo/chưa được phê duyệt'
        : 'Không thể tạo báo cáo công việc cho đơn vị bởi vì chưa Phê duyệt báo cáo của nhân viên';

    const unCompletedTitle = isChildDepartmentSummary
        ? 'Đơn vị con chưa báo cáo'
        : 'Nhân viên chưa báo cáo';

    const completedTitle = isChildDepartmentSummary
        ? 'Đơn vị con đã báo cáo'
        : 'Nhân viên đã báo cáo';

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
                    <div style={{width: '100%', color: '#EE0000', fontSize: 16, fontFamily: 'Inter', fontWeight: '400', lineHeight: '24px', wordWrap: 'break-word'}}>
                        {mainWarningText}
                    </div>

                    {unCompletedEmploy.length > 0 && (
                        <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex'}}>
                            <div style={{width: '100%', color: '#151515', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>
                                {unCompletedTitle} ({unCompletedEmploy.length})
                            </div>
                            <div style={{width: '100%', maxHeight: 248, overflowY: 'auto', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 8, display: 'flex'}}>
                                {unCompletedEmploy.map((unit, index) => (
                                    <div key={index} style={{width: '100%', height: 56, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: '#F2F6FA', borderRadius: 12, justifyContent: 'flex-start', alignItems: 'center', gap: 10, display: 'flex'}}>
                                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>{unit.name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {completedEmploy.length > 0 && (
                        <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex'}}>
                            <div style={{width: '100%', color: '#151515', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>
                                {completedTitle} ({completedEmploy.length})
                            </div>
                            <div style={{width: '100%', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 8, display: 'flex'}}>
                                {completedEmploy.map((unit, index) => {
                                    const statusInfo = showPlanStatus(unit.status);
                                    const statusBgColor = statusInfo?.bgr || '#E0F5EB';
                                    const statusTextColor = statusInfo?.color || '#00882D';
                                    const statusLabel = statusInfo?.label || unit.statusLabel;

                                    return (
                                        <div key={index} style={{width: '100%', height: 56, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: '#F2F6FA', borderRadius: 12, justifyContent: 'space-between', alignItems: 'center', display: 'flex'}}>
                                            <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: '600', lineHeight: '24px', wordWrap: 'break-word'}}>{unit.name}</div>
                                            <div style={{paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, background: statusBgColor, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 10, display: 'flex'}}>
                                                <div style={{color: statusTextColor, fontSize: 14, fontFamily: 'Inter', fontWeight: '400', lineHeight: '21px', wordWrap: 'break-word'}}>{statusLabel}</div>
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
