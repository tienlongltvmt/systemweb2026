import React from 'react';
import { Box, CircularProgress } from '@material-ui/core';
import { useSelector } from 'react-redux';
import Footer from '@components/Footer';
import './index.scss';

export default function MainLayout(props) {
    const {
        handleSubmit,
        onClickSave,
        children,
        isLoading = false,
        showFooter = false,
        footerRef = null
    } = props;
    
    // Sử dụng Redux state để track menu status (giống như trang news)
    const open = useSelector((state) => state.common.statusMenu);
    const isTablet = window.innerWidth < 1024;
    return (
        <Box className='main-layout'>
            <form
                autoComplete='off'
                role='presentation'
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
                className='wrap-content'
                style={{
                    width: open && isTablet ? '100vw' : 'unset',
                }}
            >
                {
                    isLoading ? (
                        <Box 
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height: '100%',
                                width: '100%'
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    ) : (
                        children
                    )
                }
            </form>
            
            {showFooter && (
                <Box 
                    ref={footerRef}
                    className='wrap-footer'
                    style={{ 
                        width: open && isTablet ? '100vw' : 'unset' 
                    }}
                >
                    <Footer />
                </Box>
            )}
        </Box>
    )
}