import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import { actionNewsDetailData } from '@services/actions/newsDetail';
import { LoadingHelper } from '@helpers/index';
import PostInfo from './PostInfo';
import CommentNews from '@components/News/CardInfoCommentComponent/CommentNews';
import { t } from 'i18next';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import {
    Dialog,
    DialogContent,
    IconButton,
    Box,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const VideoDetail = ({ videoInfo, onClose, open }) => {
    const { video_link, id, video_news } = videoInfo;
    const userInfo = getUserInfoAruze();
    const commentRef = useRef();
    const detailData = useSelector((store) => store.newsDetail.detailData);
    const loading = useSelector((store) => store.newsDetail.status.isLoading);
    const [localDetail, setLocalDetail] = useState(null);
    const [youtubeError, setYoutubeError] = useState(false);
    const [videoLoaded, setVideoLoaded] = useState(false);

    const dispatch = useDispatch();

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (detailData) setLocalDetail(detailData);
    }, [detailData]);

    useEffect(() => {
        setYoutubeError(false);
        setVideoLoaded(false);
        
        const timeout = setTimeout(() => {
            setVideoLoaded(true);
        }, 2000);
        
        return () => clearTimeout(timeout);
    }, [video_link]);

    const fetchData = () => {
        const payload = {
            data: {
                login: userInfo.login,
                params: { id: +id },
            },
        };
        dispatch(actionNewsDetailData(payload));
    };

    const renderVideo = (url) => {
        if (!url) return null;

        const youtubeRegex =
            /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

        const match = url.match(youtubeRegex);
        if (match && match[1]) {
            const videoId = match[1];
            return (
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0&controls=1`}
                    width="100%"
                    height="680"
                    style={{ height: '75vh', maxHeight: 900 }}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="you-video-detail"
                    title="YouTube Video"
                    loading="lazy"
                    onLoad={() => {
                        setYoutubeError(false);
                        setVideoLoaded(true);
                    }}
                    onError={() => setYoutubeError(true)}
                ></iframe>
            );
        }

        if (url.match(/\.(mp4|webm|ogg)$/i)) {
            return (
                <video 
                    width="100%" 
                    height="680" 
                    style={{ height: '75vh', maxHeight: 900 }} 
                    controls 
                    autoPlay
                    onLoadedData={() => setVideoLoaded(true)}
                    onError={() => setYoutubeError(true)}
                >
                    <source src={url} type={`video/${url.split('.').pop()}`} />
                </video>
            );
        }

        return null;
    };

    const handleFavoriteTimeline = async () => {
        try {
            const payload = {
                data: {
                    login: userInfo.login,
                    params: { id: +id },
                },
                key: 'insider.news',
                method:
                    (localDetail?.liked ?? detailData?.liked)
                        ? 'unlike_insider_news'
                        : 'like_insider_news',
            };

            const res = await commonApi(payload);
            const { data = {} } = res;
            const { result = {} } = data;
            const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

            if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                setLocalDetail((prev) => {
                    const wasLiked = prev?.liked ?? detailData?.liked;
                    const currentCount =
                        prev?.count_liked ?? detailData?.count_liked ?? 0;
                    return {
                        ...prev,
                        liked: !wasLiked,
                        count_liked: wasLiked
                            ? Math.max(0, currentCount - 1)
                            : currentCount + 1,
                    };
                });
            } else {
                toastFail(MESSAGE || t('loi_khi_tha_tim'));
            }
        } catch (error) {
            toastFail(
                error?.result?.MESSAGE || t('loi_khi_tha_tim')
            );
        }
    };

    const handleFocusComment = () => {
        commentRef.current?.focusInput();
    };

    return (
        <>
            {/* LoadingHelper khi video chưa load */}
            <LoadingHelper openDialog={open && !videoLoaded} />

            {/* Dialog chính khi video đã load */}
            <Dialog
                open={open && videoLoaded}
                onClose={onClose}
                maxWidth={false}
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        overflow: 'hidden',
                        width: 'calc(100vw - 32px)',
                        maxWidth: '1700px',
                        height: 'auto',
                        maxHeight: '90vh',
                        m: 2,
                    },
                }}
            >
                <DialogContent sx={{ 
                    p: 0, 
                    height: '100%', 
                    overflow: 'hidden',
                    '@media (max-width: 1023px)': {
                        overflow: 'auto'
                    }
                }}>
                    {localDetail?.id && (
                    <Box className="video-detail-container">
                        {/* Nút đóng */}
                        <IconButton
                            onClick={onClose}
                            sx={{
                                position: 'absolute',
                                width: '30px',
                                height: '30px',
                                top: 16,
                                right: 16,
                                zIndex: 10,
                                bgcolor: 'rgba(0,0,0,0.4)',
                                color: '#fff',
                                '&:hover': { bgcolor: 'rgba(0,0,0,0.6)' },
                            }}
                        >
                            <CloseIcon />
                        </IconButton>

                        <Box className="video-popup-wrapper">
                            {!video_news && (
                                <img
                                    className="bg-video-detail"
                                    src={icons.bgDetailVideo}
                                    alt="background"
                                />
                            )}
                            <div className="video-player-wrapper">
                                {renderVideo(video_link)}
                            </div>
                        </Box>

                        <Box className="video-content-container">
                            <div className="video-info-scroll">
                                <PostInfo
                                    authorIcon={localDetail.author.avatar}
                                    authorName={localDetail.author.name}
                                    postTime={localDetail.create_date}
                                    views={localDetail.count_view}
                                    likes={localDetail.count_liked}
                                    comments={localDetail.count_comment}
                                    postTitle={localDetail.name}
                                    postContent={localDetail.content}
                                />

                                <div className="card-comment-main">
                                    <div
                                        className="favorite-info"
                                        onClick={handleFavoriteTimeline}
                                    >
                                        <img
                                            src={
                                                localDetail?.liked
                                                    ? icons.notFavorite
                                                    : icons.newIconHeart
                                            }
                                            alt=""
                                        />
                                        {localDetail?.count_liked} {t('yeu_thich')}
                                    </div>
                                    <div
                                        className="comment-info"
                                        onClick={handleFocusComment}
                                    >
                                        <img
                                            src={icons.newIconCmtNewsDetail}
                                            alt=""
                                        />
                                        {localDetail?.count_comment}{' '}
                                        {t('binh_luan')}
                                    </div>
                                </div>

                                <div className="video-detail-comment">
                                    <CommentNews
                                        id={id}
                                        ref={commentRef}
                                        data={localDetail.comments}
                                        count_comment={localDetail.count_comment}
                                        handleReloadTimeline={() =>
                                            setLocalDetail((prev) => ({
                                                ...prev,
                                                count_comment:
                                                    (prev?.count_comment ?? 0) + 1,
                                            }))
                                        }
                                        avatarUser={localDetail.author.avatar}
                                    />
                                </div>
                            </div>
                        </Box>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
        </>
    );
};

export default VideoDetail;
