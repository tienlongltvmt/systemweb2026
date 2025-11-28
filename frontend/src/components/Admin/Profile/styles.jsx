import { makeStyles } from '@material-ui/core/styles';

export default makeStyles(() => ({
  root: { padding: '0px 20px' },

  titlePage: {
    fontFamily: 'Inter, sans-serif',
    fontWeight: 600,
    fontSize: 24,
    color: '#000000',
    marginBottom: '24px',
    lineHeight: '120%',
  },

  img: {
    width: 120,
    height: 120,
    borderRadius: '50%',
    objectFit: 'cover',
  },

  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },

  infoContainer: {
    width: '100%',
    display: 'flex',
    gap: '32px',
  },

  info: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minWidth: 0,
    height: 'auto',
  },

  // Label (1 dòng)
  P14: {
    color: '#64768B',
    fontFamily: 'Inter, sans-serif',
    fontSize: 14,
    fontWeight: 400,
    lineHeight: '150%',
    display: 'block',
    maxWidth: '100%',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  // Value (1 dòng)
  P16: {
    color: '#151515',
    fontFamily: 'Inter, sans-serif',
    fontSize: 16,
    fontWeight: 400,
    lineHeight: '150%',
    display: 'block',
    maxWidth: '100%',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  avatar: {
    display: 'flex',
    padding: '32px 16px',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    alignSelf: 'stretch',
    borderRadius: '24px',
    background: '#F6F6F6',
    width: '291px',
  },

  avatarDescription: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  heading5: {
    fontFamily: 'Inter, sans-serif',
    fontSize: 18,
    fontWeight: 600,
    lineHeight: '140%',
    margin: 0,
  },

  infoGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    flex: 1,
    minWidth: 0,
  },

  infoCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '6px',
    maxWidth: '100%',
  },

  // Desktop/Tablet: luôn 3 cột
  desktopContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: 20,
  },

  mobileContent: { display: 'none' },

  // Buttons
  actions: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 8,
    width: '100%',
  },

  buttonBase: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    padding: '8px 28px',
    width: '100%',
    gap: 8,
    borderRadius: 20,
    border: '1px solid transparent',
    cursor: 'pointer',
    transition: 'background .15s ease, transform .05s ease',
    '&:active': { transform: 'translateY(1px)' },
    '& svg': { width: 20, height: 20, flexShrink: 0 },
  },

  buttonPrimary: {
    background: '#005FAF',
    color: '#FFF',
    '&:hover': { background: '#0A66C2' },
  },

  buttonSecondary: {
    background: '#CCCCCC',
    color: '#151515',
    '&:hover': { background: '#BDBDBD' },
  },

  P14Medium: {
    color: 'inherit', // kế thừa từ button (primary: trắng, secondary: đen)
    fontFamily: 'Inter, sans-serif',
    fontSize: 14,
    fontWeight: 500,
    lineHeight: '20px',
    whiteSpace: 'nowrap',
  },

  icon: {
    width: 20,
    height: 20,
    color: 'currentColor', // theo màu chữ của nút
    flexShrink: 0,
  },

  /* ================= Tablet (iPad/iPad Pro) ================= */
  '@media (max-width: 1200px)': {
    infoContainer: {
      flexDirection: 'column-reverse',
      gap: 24,
    },
    avatar: { width: '100%' },
    info: { width: '100%', height: 'auto' },
    desktopContent: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr', // giữ 2 cột
      gap: 20,
    },
  },

  /* ================= Mobile ================= */
  '@media (max-width: 768px)': {
    img: { width: 100, height: 100 },
    infoContainer: { flexDirection: 'column-reverse', gap: 24 },
    avatar: { width: '100%' },

    mobileContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    desktopContent: { display: 'none' },
  },
}));
