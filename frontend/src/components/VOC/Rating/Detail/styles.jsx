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
    },
    ratingDepartment: {
        paddingTop: 10,
        height:'calc(100vh - 202px)',
        overflow:'hidden',
    },
    ratingSelect: {
        paddingTop: 2,
        height:'calc(100vh - 220px)',
        overflow: 'auto',
    },
    boxHelp:{
        display:'flex',
        gap:6,
        alignItems:'center',
        paddingTop:0,
        cursor:'pointer',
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
    '@media (min-width: 960px)': {
        md3: {
            flexGrow: 0,
            maxWidth: '30%',
            flexBasis: '30%'
        },
        md7: {
            flexGrow: 0,
            maxWidth: '70%',
            flexBasis: '70%'
        }
    }
}));
