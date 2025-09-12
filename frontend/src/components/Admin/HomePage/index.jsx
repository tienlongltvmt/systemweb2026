import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import useStyles from "./styles";
import { useMediaQuery } from "@material-ui/core";
import PageComponent from "@helpers/PageComponent";
import { getUserInfoApi } from "@services/apis/user";
import "./slick.css";
import "./slick-theme.css";
import { getHotNews, getDataCatogories, getDataBirthday, getDataTask } from "@services/apis/homePage";
import { getUserInfoAruze } from "@commons/storage";
import { LoadingHelper } from "@helpers/";
import { toastFail } from "@commons/utils";
import moment from "moment";
import SvgIcon from "./SvgIcon";
import images from "@assets/images";
import BirthdayPopup from "./BirthdayPopup";
import QrCode from "./QrCode";
import { Link, useHistory } from "react-router-dom";

const ProfileComponent = (props) => {
    const { onClickSave } = props;
    const classes = useStyles();
    const history = useHistory();
    const [isLoading, setIsLoading] = useState(false);

    const [imagesHotNews, setImagesHotNews] = useState([]);
    const [birthDay, setBirthDay] = useState([]);
    const [task, setTask] = useState({});
    const [listCategories, setListCategories] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [tabData, setTabData] = useState([]);
    const [dataUserProfile, setDataUserProfile] = useState(null);

    const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);
    const [showQr, setShowQr] = useState(false);

    useEffect(() => {
        const uid = getUserInfoAruze()?.uid;
        if (!uid) return;
        const key = `qrSeenThisTab_${uid}`; // mỗi tab có sessionStorage riêng
        if (!sessionStorage.getItem(key)) {
            setShowQr(true); // mở popup đúng 1 lần cho tab này
            sessionStorage.setItem(key, "1");
        }
        // không cần dependency -> chạy 1 lần khi mount
    }, []);

    const login = getUserInfoAruze()?.login;
    const isMobile = useMediaQuery("(max-width:768px)");
    const isIpadPortrait = useMediaQuery("(min-width:768px) and (max-width:1080px) and (orientation: portrait)");
    const isIpadLandscape = useMediaQuery("(min-width:768px) and (max-width:1080px) and (orientation: landscape)");
    const isIpad = isIpadPortrait || isIpadLandscape;
    const today = moment().format("MM-DD");

    // ================== SLIDER CONFIG ==================
    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: false,
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 1, slidesToScroll: 1 } },
            { breakpoint: 600, settings: { slidesToShow: 1, slidesToScroll: 1, initialSlide: 2 } },
            { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
        ],
    };

    // ================== API CALLS ==================
    const fetchUserInfo = async () => {
        try {
            const res = await getUserInfoApi({ login });
            if (res.data.result.RESULT === "SUCCESS") {
                const profile = res?.data?.result?.profile ?? {};
                setDataUserProfile(profile);
            } else {
                console.log(res?.data?.result?.MESSAGE ?? "Lấy thông tin nhân viên không thành công");
            }
        } catch (err) {
            console.error("fetchUserInfo error:", err);
        }
    };

    const fetchHotNews = async () => {
        try {
            const data = { params: { limit: 5, page: 1, sort: "date_submit DESC", filter_conditions: { hot_news: true } } };
            const res = await getHotNews(data);
            if (res.data.result.RESULT === "SUCCESS") {
                setImagesHotNews(res.data.result.DATA.records || []);
                console.log("Hot news:", res.data.result.DATA.records || []);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy hot news thất bại");
            }
        } catch (err) {
            toastFail("Đã có lỗi khi lấy hot news");
            console.error(err);
        }
    };

    const fetchBirthDay = async () => {
        try {
            const currentMonth = new Date().getMonth() + 1;
            const data = { params: { page: 1, limit: 10, filter_conditions: { month_birthday: currentMonth } } };
            const res = await getDataBirthday(data);
            if (res?.data?.result?.RESULT === "SUCCESS") {
                let records = res?.data?.result?.DATA?.records || [];
                // sort: hôm nay -> lớn hơn hôm nay -> nhỏ hơn hôm nay
                records = records.sort((a, b) => {
                    const aDate = moment(a.birthday, "YYYY-MM-DD").format("MM-DD");
                    const bDate = moment(b.birthday, "YYYY-MM-DD").format("MM-DD");
                    if (aDate === today && bDate !== today) return -1;
                    if (bDate === today && aDate !== today) return 1;
                    if (aDate >= today && bDate < today) return -1;
                    if (bDate >= today && aDate < today) return 1;
                    return aDate.localeCompare(bDate);
                });
                setBirthDay(records);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy sinh nhật thất bại");
            }
        } catch {
            toastFail("Đã có lỗi khi lấy sinh nhật");
        }
    };

    const fetchCategories = async () => {
        try {
            const params = { params: { front_page: true } };

            const res = await getDataCatogories(params);
            if (res.data.result.RESULT === "SUCCESS") {
                const raw = res.data.result.DATA.DATA || [];
                const categories = raw.slice(0, 3);

                setListCategories(categories);
                setActiveIndex(0);
                if (categories[0]?.id) fetchTabData(categories[0].id);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy categories thất bại");
            }
        } catch (err) {
            toastFail("Đã có lỗi khi lấy categories");
            console.error(err);
        }
    };

    const fetchTabData = async (categoryId) => {
        try {
            const params = { params: { page: 1, limit: 5, sort: "date_submit DESC", filter_conditions: { kind_of_news_id: categoryId } } };
            const res = await getHotNews(params);
            if (res.data.result.RESULT === "SUCCESS") {
                setTabData(res.data.result.DATA.records || []);
            }
        } catch (err) {
            console.log("fetchTabData error:", err);
        }
    };

    const fetchTask = async () => {
        try {
            const res = await getDataTask({});
            if (res.data.result.RESULT === "SUCCESS") {
                console.log(res.data.result.DATA.data || [], "Task");
                setTask(res.data.result.DATA.data || {});
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy Task thất bại");
            }
        } catch (err) {
            toastFail("Đã có lỗi khi lấy Task");
            console.error(err);
        }
    };

    // ================== INIT LOAD ==================
    useEffect(() => {
        setIsLoading(true);
        Promise.allSettled([fetchUserInfo(), fetchHotNews(), fetchBirthDay(), fetchTask()])
            .then(() => {
                fetchCategories();
            })
            .finally(() => setIsLoading(false));
    }, []);

    const handleTabClick = (index, categoryId) => {
        setActiveIndex(index);
        fetchTabData(categoryId);
    };

    // ================== YEARS/MONTHS/DAYS ==================
    const joinDate = getUserInfoAruze().date_join_company;
    let year = 0,
        month = 0,
        day = 0;
    if (joinDate) {
        const start = moment(joinDate, "YYYY-MM-DD");
        const now = moment();
        year = now.diff(start, "years");
        const afterYear = start.add(year, "years");
        month = now.diff(afterYear, "months");
        const afterMonth = afterYear.add(month, "months");
        day = now.diff(afterMonth, "days");
    }

    // ================== RENDER ==================

    return (
        <PageComponent showAll onClickSave={onClickSave} paddingX={isIpad ? "0px 24px" : "0px 159px"}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <div className={classes.container}>
                <div className={classes.dashboardContainer}>
                    <div className={classes.sliderWrapper}>
                        <Slider {...settings}>
                            {imagesHotNews.map((item, index) => (
                                <div key={index} className={classes.slickSlide}>
                                    <div
                                        style={{
                                            backgroundImage: `url(${item.avatar})`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                        }}
                                        role="link"
                                        tabIndex={0}
                                        onClick={() => history.push(`/news/news-detail/${item.id}`)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                history.push(`/news/news-detail/${item.id}`);
                                            }
                                        }}
                                        // để user thấy có thể click
                                        className={`${classes.dashboardCardImage} ${classes.clickable}`}
                                    >
                                        {/* Overlay */}
                                        <div className={classes.overlay}>
                                            <div className={classes.overlayContent}>
                                                <div className={classes.advertiseHeader}>
                                                    <div className={classes.advertiseHeaderAdvertiseTitle}>
                                                        <Link
                                                            to={`/news/news-detail/${item.id}`}
                                                            className={classes.advertiseTitleText}
                                                            style={{ textDecoration: "none", color: "inherit" }}
                                                        >
                                                            {item.name}
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className={classes.advertiseFooter}>
                                                    <div className={classes.followerContainer}>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "8px",
                                                            }}
                                                        >
                                                            <div className={classes.avatar}>
                                                                <img
                                                                    width="24"
                                                                    height="24"
                                                                    src={item.author.avatar}
                                                                    alt=""
                                                                    style={{
                                                                        borderRadius: "50%",
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className={classes.userName}>{item.author.name}</div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "16px",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    {/* SVG 1 */}
                                                                    <img src={images.view} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_view || 0}</div>
                                                            </div>
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    <img src={images.tym} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_liked || 0}</div>
                                                            </div>
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    <img src={images.comment} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_comment || 0}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    </div>

                    <div className={classes.dashboardCardWork}>
                        <div className={classes.dashboardCardWorkGroup}>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "24px",
                                }}
                            >
                                <div className={classes.heading4}>Công việc</div>
                                <div className={classes.workGroup}>
                                    <div className={classes.workItem} style={{ background: "#E6EFF7" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc</div>
                                            <div className={classes.heading2}>{task?.all_request || 0}</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec1} alt="Công việc" />
                                        </div>
                                    </div>

                                    <div className={classes.workItem} style={{ background: "#FFF1E9" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc đến hạn</div>
                                            <div className={classes.heading2}>{task?.due_task_count || 0}</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec2} alt="Công việc" />
                                        </div>
                                    </div>

                                    <div className={classes.workItem} style={{ background: "#FFEDED" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc quá hạn</div>
                                            <div className={classes.heading2}>{task?.overdue_task_count || 0}</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec3} alt="Công việc" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Thanks group */}
                            <div className={classes.dashboardCardThanksGroup}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "24px",
                                    }}
                                >
                                    {/* Circle Background SVG */}
                                    <div className={classes.imgCardThanksGroup}>
                                        <img className={classes.imgCardThanksGroup} src={images.Group69} alt="Group69" />
                                    </div>

                                    {/* Text Content */}
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "8px",
                                        }}
                                    >
                                        <div>
                                            <span className={classes.titleThanksGroup}>EuroWindow</span>
                                            <span className={classes.contentThanksGroup} style={{ fontWeight: 400 }}>
                                                {" "}
                                                cảm ơn bạn vì đã đồng hành cùng chúng tôi trong
                                            </span>
                                        </div>
                                        <div className={classes.durationLine}>
                                            <span className={classes.customP2}>
                                                <b>{year}</b> năm
                                            </span>
                                            <span className={classes.dotSep}>{"\u00A0.\u00A0"}</span>
                                            <span className={classes.customP2}>
                                                <b>{month}</b> tháng
                                            </span>
                                            <span className={classes.dotSep}>{"\u00A0.\u00A0"}</span>
                                            <span className={classes.customP2}>
                                                <b>{day}</b> ngày
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={classes.dashboardCardBirthdayGroup}>
                            <div className={classes.birthdayHeader}>
                                <div className={classes.heading4}>Sinh nhật tháng {new Date().getMonth() + 1}</div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "4px",
                                        color: "#005FAF",
                                        fontSize: "14px",
                                        cursor: "pointer",
                                    }}
                                    onClick={() => setShowBirthdayPopup(true)}
                                >
                                    Xem tất cả
                                    <SvgIcon icon="arrowRight" width={16} height={16} />
                                </div>
                            </div>
                            <div className={classes.dashboardCardBirthdayCard}>
                                <div className={classes.birthdayScroll}>
                                    {(() => {
                                        const today = moment().format("MM-DD");
                                        const loginUid = getUserInfoAruze()?.uid?.toString();
                                        // Tìm user login có sinh nhật trùng hôm nay
                                        const birthdayTodayLogin = birthDay.find((u) => {
                                            return moment(u.birthday).format("MM-DD") === today && u.code?.toString() === loginUid;
                                        });
                                        // Các user khác
                                        const otherBirthdays = birthDay.filter(
                                            (u) => !(moment(u.birthday).format("MM-DD") === today && u.code?.toString() === loginUid),
                                        );

                                        // Hiển thị user login lên đầu nếu có
                                        const list = [...(birthdayTodayLogin ? [birthdayTodayLogin] : []), ...otherBirthdays];

                                        if (list.length === 0) {
                                            return <div style={{ color: "#888" }}>Không có sinh nhật</div>;
                                        }

                                        return list.map((u, idx) => {
                                            const isLogin = u.code?.toString() === loginUid?.toString();
                                            const isToday = moment(u.birthday).format("MM-DD") === today;

                                            // Chỉ đánh dấu đặc biệt nếu là user login và sinh nhật hôm nay
                                            if (isLogin && isToday) {
                                                return (
                                                    <div
                                                        key={u.uid || idx}
                                                        className={classes.birthdaySpecial}
                                                        style={{
                                                            backgroundColor: "lightgray",
                                                            backgroundImage: `url(${images.birthday})`,
                                                            backgroundRepeat: "no-repeat",
                                                            backgroundPosition: "center center",
                                                            backgroundSize: "cover",
                                                        }}
                                                    >
                                                        <div className={classes.birthdayUser}>
                                                            <img
                                                                src={u.avatar || "Avatar.png"}
                                                                alt={u.name}
                                                                className={classes.birthdayAvatar}
                                                                style={{
                                                                    borderRadius: "50%",
                                                                }}
                                                            />
                                                            <div className={classes.birthdayName}>{u.name} (Bạn)</div>
                                                        </div>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "6px",
                                                            }}
                                                        >
                                                            <img src={images.iconBirthday} alt="iconBirthday" />
                                                            <span>{moment(u.birthday).format("DD/MM")}</span>
                                                        </div>
                                                    </div>
                                                );
                                            }

                                            // Các trường hợp còn lại
                                            return (
                                                <div key={u.uid || idx} className={classes.birthdayItem}>
                                                    <div className={classes.birthdayUser}>
                                                        <img
                                                            src={u.avatar || "Avatar.png"}
                                                            alt={u.name}
                                                            className={classes.birthdayAvatar}
                                                            style={{
                                                                borderRadius: "50%",
                                                            }}
                                                        />
                                                        <div className={classes.birthdayName}>
                                                            {u.name}
                                                            {isLogin ? <b> (Bạn)</b> : null}
                                                        </div>
                                                    </div>
                                                    {isToday ? (
                                                        <button className={classes.birthdayBtn}>Gửi lời chúc</button>
                                                    ) : (
                                                        <div className={classes.birthdayDate}>{moment(u.birthday).format("DD/MM")}</div>
                                                    )}
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={classes.noticeContainer}>
                    <div className={classes.noticeGroup}>
                        <div className={classes.tabScroll}>
                            {listCategories.map((cat, index) => (
                                <div
                                    key={cat.id || index}
                                    //   onClick={() => setActiveIndex(index)}
                                    onClick={() => handleTabClick(index, cat.id)}
                                    style={{
                                        position: "relative",
                                        flex: "0 0 auto",
                                        cursor: "pointer",
                                        paddingBottom: "8px",
                                    }}
                                >
                                    <div
                                        className={classes.heading4}
                                        style={{
                                            color: activeIndex === index ? "#151515" : "#677383",
                                            fontWeight: activeIndex === index ? 600 : 400,
                                        }}
                                    >
                                        {cat.name}
                                    </div>

                                    {activeIndex === index && (
                                        <div
                                            style={{
                                                width: "48px",
                                                height: "2px",
                                                position: "absolute",
                                                bottom: 0,
                                                left: "50%",
                                                transform: "translateX(-50%)",
                                                background: "#005FAF",
                                                borderRadius: "2px",
                                            }}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                        <Link
                            to="/news"
                            style={{ display: "flex", alignItems: "center", gap: 4, textDecoration: "none", color: "#005FAF" }}
                            aria-label="Xem tất cả tin tức"
                        >
                            <div className={classes.p14Medium}>Xem tất cả</div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M8 5.33325L12 9.99992L8 14.6666"
                                    stroke="#005FAF"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </Link>
                    </div>

                    <div className={classes.postContainer} style={{ marginTop: "20px" }}>
                        {Array.isArray(tabData) && tabData.length > 0 ? (
                            <>
                                {/* Main Post */}
                                <div className={classes.postMain}>
                                    {/* Ảnh: chỉ ảnh click được */}
                                    <Link
                                        to={`/news/news-detail/${tabData[0]?.id}`}
                                        className={classes.mainPostImageLink}
                                        style={{ display: "block", textDecoration: "none", color: "inherit" }}
                                        aria-label={`Xem chi tiết: ${tabData[0]?.name || ""}`}
                                    >
                                        <div
                                            className={classes.mainPostImage}
                                            style={{
                                                backgroundImage: `url(${tabData[0]?.avatar})`,
                                                backgroundPosition: "center",
                                                backgroundRepeat: "no-repeat",
                                                backgroundSize: "cover",
                                            }}
                                        />
                                    </Link>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                        {/* Title: 2 dòng + ellipsis, chỉ title click */}
                                        <div className={classes.p18Medium}>
                                            <Link
                                                to={`/news/news-detail/${tabData[0]?.id}`}
                                                className={classes.mainPostTitle}
                                                style={{ color: "inherit", textDecoration: "none" }}
                                            >
                                                {tabData[0]?.name}
                                            </Link>
                                        </div>

                                        {/* Author + Stats (không clickable) */}
                                        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <div className={classes.avatar}>
                                                    <img
                                                        width="24"
                                                        height="24"
                                                        src={tabData[0]?.author?.avatar || "Avatar.png"}
                                                        alt=""
                                                        style={{ borderRadius: "50%" }}
                                                    />
                                                </div>
                                                <div className={classes.userName} style={{ color: "#151515" }}>
                                                    {tabData[0]?.author?.name || "LanNTD"}
                                                </div>
                                            </div>

                                            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <div>
                                                        <img src={images.view1} alt="" />
                                                    </div>
                                                    <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                        {tabData[0]?.count_view || 0}
                                                    </div>
                                                </div>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <div>
                                                        <img src={images.tym1} alt="" />
                                                    </div>
                                                    <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                        {tabData[0]?.count_liked || 0}
                                                    </div>
                                                </div>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <div>
                                                        <img src={images.comment1} alt="" />
                                                    </div>
                                                    <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                        {tabData[0]?.count_comment || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* List Post */}
                                <div className={classes.postList}>
                                    {tabData.slice(1).map((item) => (
                                        <div className={classes.postItemGroup} key={item.id}>
                                            {/* Ảnh: chỉ ảnh click được */}
                                            <Link
                                                to={`/news/news-detail/${item.id}`}
                                                className={classes.postImgItemLink}
                                                style={{ display: "block", textDecoration: "none", color: "inherit" }}
                                                aria-label={`Xem chi tiết: ${item.name || ""}`}
                                            >
                                                <div
                                                    className={classes.postImgItem}
                                                    style={{
                                                        backgroundImage: `url(${item?.avatar})`,
                                                        backgroundPosition: "center",
                                                        backgroundRepeat: "no-repeat",
                                                        backgroundSize: "cover",
                                                    }}
                                                />
                                            </Link>

                                            <div className={classes.postItem}>
                                                {/* Title: giữ Link */}
                                                <div className={classes.p16Medium}>
                                                    <Link
                                                        to={`/news/news-detail/${item.id}`}
                                                        style={{ color: "inherit", textDecoration: "none" }}
                                                    >
                                                        {item.name}
                                                    </Link>
                                                </div>

                                                {/* Author + Stats (không clickable) */}
                                                <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                        <div className={classes.avatar}>
                                                            <img
                                                                width="24"
                                                                height="24"
                                                                src={item.author?.avatar || "Avatar.png"}
                                                                alt=""
                                                                style={{ borderRadius: "50%" }}
                                                            />
                                                        </div>
                                                        <div className={classes.userName} style={{ color: "#151515" }}>
                                                            {item.author?.name || "LanNTD"}
                                                        </div>
                                                    </div>

                                                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                                                        <div style={{ display: "flex", gap: "4px" }}>
                                                            <div>
                                                                <img src={images.view1} alt="" />
                                                            </div>
                                                            <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                                {item.count_view || 0}
                                                            </div>
                                                        </div>
                                                        <div style={{ display: "flex", gap: "4px" }}>
                                                            <div>
                                                                <img src={images.tym1} alt="" />
                                                            </div>
                                                            <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                                {item.count_liked || 0}
                                                            </div>
                                                        </div>
                                                        <div style={{ display: "flex", gap: "4px" }}>
                                                            <div>
                                                                <img src={images.comment1} alt="" />
                                                            </div>
                                                            <div className={classes.numberCount} style={{ color: "#7C8694" }}>
                                                                {item.count_comment || 0}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            // ====== NHÁNH KHÔNG CÓ DỮ LIỆU ======
                            <div className={classes.emptyWrap} style={{ padding: "24px 0" }}>
                                <p className={classes.p14Medium} style={{ color: "#7C8694", margin: 0 }}>
                                    Không có dữ liệu
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {showQr && <QrCode onClose={() => setShowQr(false)} />}

            {showBirthdayPopup && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.25)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <BirthdayPopup month={new Date().getMonth() + 1} onClose={() => setShowBirthdayPopup(false)} />
                </div>
            )}
        </PageComponent>
    );
};

export default ProfileComponent;
