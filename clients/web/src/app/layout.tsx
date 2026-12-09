import "./globals.css";

import {cn} from "@/lib/utils";
import {ReactNode} from "react";
import type {Metadata} from "next";
import {Geist} from "next/font/google";
import {Toaster} from "@/Components/Ui/sonner";
import {baseMetaData} from './config/metadata';
import {ApolloProvider} from "@/Components/providers/ApolloProvider";

const geist = Geist({subsets: ["latin"], variable: "--font-sans"});

export const metadata: Metadata = baseMetaData;

export default function RootLayout({children}: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans", geist.variable)}
    >
    <body>
    <ApolloProvider>
      <main className="flex-1">{children}</main>
      <Toaster/>
    </ApolloProvider>
    </body>
    </html>
  );
}
