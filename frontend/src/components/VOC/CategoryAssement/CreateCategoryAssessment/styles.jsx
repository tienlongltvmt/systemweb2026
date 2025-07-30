import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';
const styleBoxStatus = {
    borderRadius: "16px",
    display: 'flex',
    alignItems: 'center',
    justifyContent:'center',
    padding:'4px 8px',
    height:25,
    minWidth:120,
    fontSize: "14px",
    lineHeight: "16px",
    background: "#E0EBFD",
}
export default makeStyles((theme) => ({
    root: {
        marginBottom:64,
    },
    ratingDepartment: {
        paddingTop: 10,
        height:'calc(100vh - 281px)',
        overflow:'hidden',
    },
    ratingSelect: {
        paddingTop: 2,
        height:'calc(100vh - 285px)',
        overflow: 'auto',
    },
    boxHelp:{
        display:'flex',
        gap:6,
        alignItems:'center',
        paddingTop:0,
    },
    titleHelp:{
        fontWeight: 500,   
        fontSize: 14,
        lineHeight: "20px",
        color: "#2068F6"
    },
    headingStatus:{
        ...styleBoxStatus,
    },
    titleStatus:{
        fontWeight: 600,
        fontSize: 12,
        lineHeight: "14px",
        color: "#1954C5",
        position:'relative',
        '&::before': {
            content: '""',
            position: 'absolute',
            zIndex: 10,
            width: 6,
            height: 6,
            borderRadius:'50%',
            background: "#1954C5",
            left:-12,
            top:4
        }
    },
    groupBtnAction:{
        display:'flex',
        alignItems:'center',
        gap:12,
        marginTop:8,
        justifyContent:'flex-end'
    },
    footer: {
        zIndex:100,
        position: "fixed",
        width: "100%",
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 288,
        height: 60,
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    requireText:{
        color: colors.pink,
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    titleField:{
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color: "#292D32",

    },
}));


export const styleBtn = {
    backgroundColor: '#007FFF',
    width: 140,
    height: 36,
    color: 'rgb(255, 255, 255)',
    fontWeight: 500,
    fontSize: '14px',
    padding: '8px 16px',
    borderRadius: 10,
};

export const styleBtnCoppy ={
    backgroundColor: '#D8D8D8',
    width: 190,
    height: 36,
    color: '#343434',
    fontWeight: 500,
    fontSize: '14px',
    padding: '8px 16px',
    lineHeight:'20px',
    borderRadius: 10,
}