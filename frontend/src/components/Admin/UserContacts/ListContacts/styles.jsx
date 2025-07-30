// created by vandao on 20/04/2022;
import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

const flexCenter = {
    display:'flex',
    alignItems:'center',
    justifyContent:'center'
}
export default makeStyles((theme) => ({
    main:{
        display:'flex',
        flexDirection:'column',
        gap:24,
    },
    cardView:{
        display:'flex',
        flexDirection:'column',
        minHeight: 330,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)'
    },
    superiorText: {
        cursor:'pointer',
    },
    cardHeader:{
        textAlign:'center',
        paddingTop: 8,
        height: 120,
    //    display:'flex',
        // gap:12,  
    //    position: "relative",
    },
    // avatar
    cardAvatar:{
        width: "30%",
        margin: "auto"
        // ...flexCenter
    },
    // text head
    // headerText:{
    //     flex:1,
    //     display:'flex',
    //     flexDirection:'column',
    //     gap:4,
    // },
    subTitle:{
        color: "#000000",
        fontSize:16,
        cursor:'pointer',
        fontWeight: 700
    },
    subText:{
        color: "#555555",
        fontSize:14,
        fontWeight: 500
    },
    level:{
        background: "#007FFF",
        borderRadius: 24,
        border: "0.1px solid #CCCCCC",
        alignItems: "center",
        display: 'flex',
        justifyContent: "center",
        padding: "5px 8px",
        height: 28,
        fontSize: 14,
        fontWeight: "bold",
        lineHeight:'20px',
        fontFamily:'Noto Sans,sans-serif ',
        position:'absolute',
        width: 65,
        right: 0,
    },
    divInfo:{
        // paddingLeft:"calc(10% + 12px )",
        padding:"10px",
        gap: 8,
        display: "flex",
        flexDirection: "column",
    },
    des:{
        display: "-webkit-box",
        boxOrient: "vertical",
        lineClamp: 4,
        wordBreak: "break-all",
        overflow: "hidden",
        color: "rgb(74, 144, 226)",
        fontSize:14,
        lineHeight:'24px',
        fontFamily:'Noto Sans,sans-serif ',
    },
    paginate:{
        '& .MuiPaginationItem-previousNext':{
            border: 'none !important',
            outline:'none !important',
          },
          "& .MuiButtonBase-root":{
            background: "#FFFFFF",
            border: "1px solid #DBE0E3",
            borderRadius: 10,
            fontWeight: 600,
            fontSize: 14,
            lineHeight: "20px",
            color: "#7E7E7E",
          },
          '& .Mui-selected': {
            color: '#FFFFFF',
            backgroundColor: ' #7E7E7E   !important',
            border: 'none !important',
            outline:'none !important',
            borderRadius: '10px',
          },
          "& .MuiSvgIcon-root":{
            fontSize:'1.5rem'
          }
    },
    item:{
        display:'flex',
        alignItems:'center',
        gap:4,
        wordBreak:'break-word',
        paddingTop: 5
    },
    superiorLast:{
        fontWeight:'bold',
    }
}));
