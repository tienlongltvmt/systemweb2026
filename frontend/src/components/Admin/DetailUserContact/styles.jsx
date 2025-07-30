// created by vandao on 20/04/2022;
import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    detailContact:{
        width: "100%",
        height: "100%",
        backgroundColor: '#E5E5E5',
        paddingTop:65,
        overflow: "hidden",
        "& .MuiGrid-root":{
            height:"100%",
        }
    },
    main:{
        display:'flex',
        flexDirection:'column',
        gap:24,
        padding: "24px 26px",
        overflow:'auto',
        overflowX:'hidden',
        maxHeight:'100%',
    },
    heading:{
        fontFamily:'Noto Sans,sans-serif ',
        fontWeight: 'bold',
        color: "#414042",
        fontSize:24,
        lineHeight:'30px',
        padding:'0 16px',
    },
    detail: {
        '& ::-webkit-scrollbar': {
            width: 6,
            height: 6,
        },
        '& ::-webkit-scrollbar-track': {
            '-webkit-box-shadow': `inset 0 0 6px #E0E0E0`,
            borderRadius: 6,
        },
        '& ::-webkit-scrollbar-thumb': {
            backgroundColor: '#E0E0E0',
            borderRadius: 6,
        },
    },
    container:{
        height: '40%',
        display:'flex',
        flexDirection:'column',
        alignItems:'center',
        justifyContent:'center',
        alignSelf: "center"
    },
    wrapAvatar:{
        display:'flex',
        marginBottom:5,
        alignItems:'center',
        justifyContent:'center',
        "& .MuiAvatar-root":{
            width:132,
            height:132,
            borderRadius: '20px !important'
        }
    },
    profileImage:{
        "& .MuiAvatar-img": {
            objectFit: 'fill !important'
        }
    },
    wrapperText:{
        display:'flex',
        flexDirection:'column',
        alignItems:'center',
        justifyContent:'center',
    },
    subTitle:{
        fontWeight: 700,
        color: "#000000",
        fontSize: 24,
        padding:'5px 0',
    },
    subText:{
        fontWeight: 500,
        color: "#343434",
        fontSize: 14,
        textAlign:'center',

    },
    description:{
        fontWeight: '600',
        color: "#555555",
        fontSize:14,
        lineHeight:'28px',
        padding:'24px',
        wordBreak: "break-word",
        textAlign: "center"
    },
    info:{
        display:'flex',
        justifyContent: 'space-between',
        flexDirection:'column',
        alignSelf: "center",
        width:'70%',
        gap: 16,
    },
    titleInfo:{
        fontWeight: 400,
        color: "#343434",
        fontSize: 16
    },
    textInfo:{
        fontWeight: 500,
        color: "#343434",
        fontSize: 16
    },
    superiorText:{
        fontWeight: 500,
        fontSize: 16,
        color: "#343434",
    },
    superiorLast:{
        fontWeight: 500,
        wordBreak: "break-word",
        color: "#794F20",
        fontSize: 16
    }
}));
