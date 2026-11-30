import React from "react";
import type {Metadata} from 'next';
import {baseMetaData} from "@/app/config/metadata";
import Footer from "@/Components/layout/Footer/Footer";
import Header from "@/Components/layout/Header/Header";

export const metadata: Metadata = baseMetaData;

export default function PagesLayout(
  {
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>
) {
  return (
    <>
      <Header/>

      <main>{children}</main>

      <Footer/>
    </>
  );
}
