import React from 'react';
import { Box, Button, Dialog, IconButton, Typography } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';

export default function CnnvResultDialog({ open, onClose, goals }) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                style: {
                    width: '379px',
                    maxWidth: '379px',
                    borderRadius: '12px',
                    boxShadow: '0px 12px 60px rgba(0, 0, 0, 0.1)',
                }
            }}
        >
            <Box
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '16px',
                    gap: '16px',
                    background: '#FFFFFF',
                }}
            >
                <Box
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '0px',
                        gap: '16px',
                        width: '100%',
                        flex: 'none',
                        order: 0,
                        alignSelf: 'stretch',
                        flexGrow: 0,
                    }}
                >
                    <Box
                        style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0px',
                            gap: '16px',
                            width: '100%',
                            flex: 'none',
                            order: 0,
                            alignSelf: 'stretch',
                            flexGrow: 0,
                        }}
                    >
                        <Typography
                            style={{
                                fontFamily: 'Inter',
                                fontStyle: 'normal',
                                fontWeight: 600,
                                fontSize: '24px',
                                lineHeight: '120%',
                                color: '#151515',
                            }}
                        >
                            Kết quả cần đạt được
                        </Typography>
                        <IconButton
                            onClick={onClose}
                            style={{
                                width: '30px',
                                height: '30px',
                                padding: 0,
                                flex: 'none',
                            }}
                        >
                            <CloseIcon style={{ fontSize: '24px', color: '#151515' }} />
                        </IconButton>
                    </Box>
                    
                    <Box
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            padding: '0px',
                            gap: '12px',
                            width: '100%',
                            flex: 'none',
                            order: 1,
                            alignSelf: 'stretch',
                            flexGrow: 0,
                        }}
                    >
                        {goals.map((goal, index) => (
                            goal.expect_result && (
                                <Typography
                                    key={index}
                                    style={{
                                        fontFamily: 'Inter',
                                        fontStyle: 'normal',
                                        fontWeight: 400,
                                        fontSize: '14px',
                                        lineHeight: '150%',
                                        color: '#000000',
                                        width: '100%',
                                        flex: 'none',
                                        order: index,
                                        alignSelf: 'stretch',
                                        flexGrow: 0,
                                    }}
                                >
                                    {goal.expect_result}
                                </Typography>
                            )
                        ))}
                    </Box>
                    
                    <Button
                        onClick={onClose}
                        style={{
                            boxSizing: 'border-box',
                            display: 'flex',
                            flexDirection: 'row',
                            justifyContent: 'center',
                            alignItems: 'center',
                            padding: '8px 24px',
                            gap: '12px',
                            width: '283px',
                            height: '44px',
                            border: '1px solid #005FAF',
                            borderRadius: '50px',
                            flex: 'none',
                            order: 2,
                            flexGrow: 0,
                            fontFamily: 'Inter',
                            fontStyle: 'normal',
                            fontWeight: 500,
                            fontSize: '16px',
                            lineHeight: '150%',
                            textAlign: 'center',
                            color: '#005FAF',
                            textTransform: 'none',
                            background: 'transparent',
                        }}
                    >
                        Đóng
                    </Button>
                </Box>
            </Box>
        </Dialog>
    );
}
