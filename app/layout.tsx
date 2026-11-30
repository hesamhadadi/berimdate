import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Berim Date — A little closer, wherever you are',description:'Turn your feelings into a little world. Create interactive dates, love letters and a marriage proposal made just for them.',icons:{icon:'/favicon.svg'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
