import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root:{
        paddingTop:16,
        height:"100%",
        display:'flex',
        flexDirection:'column',
        gap:20,
    },
    headerBox:{
        display:'flex',
        justifyContent:'space-between'
    },
    titleHead:{
        fontWeight: 600,
        fontSize: 20,
        lineHeight: "30px",
        color: "#000000",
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
}));
