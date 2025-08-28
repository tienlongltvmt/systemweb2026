// created by vandao 13/04/2022
import React from 'react';
import { useParams } from 'react-router';
import ApprovedNewsDialog from './ApprovedNewsDialog';
import SendApprovedNewsDialog from './SendApprovedNewsDialog';

const DialogNews = (props) => {
    const { type, open, onClose ,dataForm ,handleSendApprove ,setIsLoading,textfieldReason} = props;

    const { id } = useParams();

    return (
        <>
            {type === 'action_approve' && (
                <ApprovedNewsDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={type}
                    id={+id}
                    dataForm={dataForm}
                    textfieldReason={textfieldReason}
                />
            )}
            {type === 'action_send' && (
                <SendApprovedNewsDialog
                    openDialog={open}
                    closeDialog={onClose}
                    typeDialog={type}
                    id={+id}
                    dataForm={dataForm}
                    handleSendApprove={handleSendApprove}
                    setIsLoading={setIsLoading}
                />
            )}
        </>
    );
};

export default DialogNews;
