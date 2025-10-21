import React, { useEffect, useRef, useState } from 'react';
import './index.scss';
import NewWindow from 'react-new-window';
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

const VideoDetail = ({ videoInfo, onClose }) => {
    const { video_link, id, video_news } = videoInfo;
    const userInfo = getUserInfoAruze();
    const commentRef = useRef();
    const detailData = useSelector((store) => store.newsDetail.detailData);
    const [localDetail, setLocalDetail] = useState(null);
    const loading = useSelector((store) => store.newsDetail.status.isLoading);
    const [youtubeError, setYoutubeError] = useState(false);

    const dispatch = useDispatch();

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (detailData) {
            setLocalDetail(detailData);
        }
    }, [detailData]);

    // Reset YouTube error khi video link thay đổi
    useEffect(() => {
        setYoutubeError(false);
    }, [video_link]);

    const fetchData = () => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    id: +id,
                },
            },
        };
        dispatch(actionNewsDetailData(payload));
    }

    const renderVideo = (url) => {
        if (!url) return null;
    
        // --- Xử lý YouTube ---
        const youtubeRegex =
            /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    
        const match = url.match(youtubeRegex);
        if (match && match[1]) {
            const videoId = match[1];
            return (
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&showinfo=0&controls=1&enablejsapi=1&origin=${window.location.origin}`}
                    width="100%"
                    height="400"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    className="you-video-detail"
                    title="YouTube Video"
                    loading="lazy"
                    onLoad={() => {
                        // Reset error state khi iframe load thành công
                        setYoutubeError(false);
                    }}
                    onError={() => {
                        console.error('YouTube iframe error - setting fallback');
                        setYoutubeError(true);
                    }}
                ></iframe>
            );
        }
    
        // --- Xử lý video file (.mp4, .webm, ...) ---
        if (url.match(/\.(mp4|webm|ogg)$/i)) {
            return (
                <video width="100%" height="400" controls autoPlay>
                    <source src={url} type={`video/${url.split(".").pop()}`} />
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
                    params: {
                        id: +id,
                    },
                },
                key: 'insider.news',
                method: (localDetail?.liked ?? detailData?.liked) ? 'unlike_insider_news' : 'like_insider_news',
            };

            const res = await commonApi(payload);

            const { data = {} } = res;
            const { result = {} } = data;
            const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
            if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                // Update UI locally to avoid refetching detail which may increment view count
                setLocalDetail((prev) => {
                    const wasLiked = prev?.liked ?? detailData?.liked;
                    const currentCount = prev?.count_liked ?? detailData?.count_liked ?? 0;
                    return {
                        ...prev,
                        liked: !wasLiked,
                        count_liked: wasLiked ? Math.max(0, currentCount - 1) : currentCount + 1,
                    };
                });
            } else {
                toastFail(MESSAGE ? MESSAGE : t('loi_khi_tha_tim'));
            }
        } catch (error) {
            toastFail(error?.result?.MESSAGE ? error.result.MESSAGE : t('loi_khi_tha_tim'));
        }
    };

    const handleFocusComment = () => {
        commentRef.current?.focusInput();
    };

    const getPopupFeatures = () => {
        const width = window.innerWidth;

        if (width <= 1024) {
            return `width=${screen.width},height=${screen.height},left=0,top=0`;
        }

        const popupWidth = width * 0.8;
        const popupHeight = 720;
        const left = (screen.width - popupWidth) / 2;
        const top = (screen.height - popupHeight) / 2;

        return `width=${popupWidth}, max-width: 1550px; ,height=${popupHeight},left=${left},top=${top},resizable=yes`;
    };

    return (
        <NewWindow title='Video Detail' features={getPopupFeatures()} onUnload={onClose}>
            <LoadingHelper openDialog={loading} />
            {localDetail?.id && (
                <div className='video-detail-container'>
                    <div className='video-popup-wrapper'>
                        {/* Ảnh nền */}
                        {!video_news && (
                            <img
                                className='bg-video-detail'
                                src={icons.bgDetailVideo}
                                alt='background'
                            />
                        )}

                        {/* Nút đóng */}
                        <img
                            className='close-video-detail'
                            src={icons.newCloseBtn}
                            alt='close'
                            onClick={onClose}
                        />

                        {/* Video */}
                        <div className="video-player-wrapper">
                            {renderVideo(video_link)}
                        </div>
                    </div>

                    <div className='video-content-container'>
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
                        <div className='card-comment-main'>
                            <div className='favorite-info' onClick={handleFavoriteTimeline}>
                                <img
                                    src={(localDetail?.liked ? icons.notFavorite : icons.newIconHeart)}
                                    alt=''
                                />
                                {localDetail?.count_liked} {t('yeu_thich')}
                            </div>
                            <div className='comment-info' onClick={handleFocusComment}>
                                <img src={icons.newIconCmtNewsDetail} alt='' />
                                {localDetail?.count_comment} {t('binh_luan')}
                            </div>
                            <div />
                        </div>
                        <div className='video-detail-comment'>
                            <CommentNews
                                id={id}
                                ref={commentRef}
                                data={localDetail.comments}
                                count_comment={localDetail.count_comment}
                                handleReloadTimeline={() => setLocalDetail((prev) => ({
                                    ...prev,
                                    count_comment: (prev?.count_comment ?? 0) + 1,
                                }))}
                                avatarUser={localDetail.author.avatar}
                            />
                        </div>
                    </div>
                </div>
            )}
        </NewWindow>
    );
};

export default VideoDetail;
