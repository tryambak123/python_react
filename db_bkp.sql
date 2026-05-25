--
-- PostgreSQL database dump
--

\restrict ElTNOqfJvyr576pFJGfKfLlYOF5ZEgOVKs2kaB6QlKmakyb6vao3mF6tWvjfOHF

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-05-25 12:11:15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 6 (class 2615 OID 16388)
-- Name: products; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA products;


ALTER SCHEMA products OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 220 (class 1259 OID 16389)
-- Name: products; Type: TABLE; Schema: products; Owner: postgres
--

CREATE TABLE products.products (
    name "char"[] NOT NULL,
    id integer NOT NULL,
    type "char"[],
    description text
);


ALTER TABLE products.products OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16398)
-- Name: category; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.category (
    id integer NOT NULL,
    named "char"[]
);


ALTER TABLE public.category OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16431)
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying,
    description character varying,
    price double precision,
    quantity integer
);


ALTER TABLE public.products OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 16430)
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO postgres;

--
-- TOC entry 5035 (class 0 OID 0)
-- Dependencies: 222
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- TOC entry 224 (class 1259 OID 16442)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    email character varying NOT NULL,
    password text NOT NULL,
    id integer NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 5036 (class 0 OID 0)
-- Dependencies: 224
-- Name: TABLE users; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.users IS 'User records';


--
-- TOC entry 225 (class 1259 OID 16461)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.users ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 4870 (class 2604 OID 16434)
-- Name: products id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- TOC entry 5024 (class 0 OID 16389)
-- Dependencies: 220
-- Data for Name: products; Type: TABLE DATA; Schema: products; Owner: postgres
--



--
-- TOC entry 5025 (class 0 OID 16398)
-- Dependencies: 221
-- Data for Name: category; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5027 (class 0 OID 16431)
-- Dependencies: 223
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.products VALUES (1, 'Phone', 'A smartphone', 699.99, 50);
INSERT INTO public.products VALUES (2, 'Laptop', 'A powerful laptop', 999.99, 30);
INSERT INTO public.products VALUES (3, 'Pen', 'A blue ink pen', 1.99, 100);
INSERT INTO public.products VALUES (4, 'Table', 'A wooden table', 199.99, 20);
INSERT INTO public.products VALUES (5, 'Remote', 'TV Remote', 56, 6);
INSERT INTO public.products VALUES (6, 'Table', 'table', 90, 7);
INSERT INTO public.products VALUES (7, 'Fan', 'Table fan', 520, 4);
INSERT INTO public.products VALUES (8, 'Earphone', 'Ear phone', 1900, 17);


--
-- TOC entry 5028 (class 0 OID 16442)
-- Dependencies: 224
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.users OVERRIDING SYSTEM VALUE VALUES ('serbiastrongseptembereleven@gmail.com', '12345678', 4);


--
-- TOC entry 5037 (class 0 OID 0)
-- Dependencies: 222
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.products_id_seq', 1, false);


--
-- TOC entry 5038 (class 0 OID 0)
-- Dependencies: 225
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 4, true);


--
-- TOC entry 4872 (class 2606 OID 16397)
-- Name: products products_pkey; Type: CONSTRAINT; Schema: products; Owner: postgres
--

ALTER TABLE ONLY products.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- TOC entry 4876 (class 2606 OID 16439)
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- TOC entry 4873 (class 1259 OID 16441)
-- Name: ix_products_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_products_id ON public.products USING btree (id);


--
-- TOC entry 4874 (class 1259 OID 16440)
-- Name: ix_products_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_products_name ON public.products USING btree (name);


-- Completed on 2026-05-25 12:11:15

--
-- PostgreSQL database dump complete
--

\unrestrict ElTNOqfJvyr576pFJGfKfLlYOF5ZEgOVKs2kaB6QlKmakyb6vao3mF6tWvjfOHF

