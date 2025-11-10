import React, { useState, useEffect } from "react";
import { Trash2, Edit, MessageCircle, Plus, Search } from "lucide-react";

export default function App() {
  //Estados

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [comentarios, setComentarios] = useState({}); // Armazenar comentários por postId
  const [postExpandido, setPostExpandido] = useState(null); // Armazenar o ID do post com comentários visíveis
  const [editando, setEditando] = useState(null); // Armazenar o ID do post que está sendo editado
  const [tituloEdit, setTituloEdit] = useState(""); // Armazenar o título editado
  const [corpoEdit, setCorpoEdit] = useState(""); // Armazenar o corpo editado
  const [criando, setCriando] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState("");
  const [novoCorpo, setNovoCorpo] = useState("");

  //Buscar posts
  const carregarPosts = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts"
      );
      const data = await response.json();

      //Pega apenas os 10 primeiros posts
      setPosts(data.slice(0, 10));
    } catch (error) {
      console.error("Erro ao carregar posts:", error);
    } finally {
      setLoading(false);
    }
  };

  //Carregar posts ao iniciar
  useEffect(() => {
    carregarPosts();
  }, []);

  //Buscar Comentários
  const buscarComentarios = async (postId) => {
    //se já esta expandido, fecha
    if (postExpandido === postId) {
      setPostExpandido(null);
      return;
    }

    //se já buscou os comentários antes, só expande
    if (comentarios[postId]) {
      setPostExpandido(postId);
      return;
    }

    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${postId}/comments`
      );
      const data = await response.json();

      //Salva os comentários desse post
      setComentarios({
        ...comentarios,
        [postId]: data,
      });

      setPostExpandido(postId);
    } catch (error) {
      console.error("Erro ao buscar comentários:", error);
    }
  };

  //Iniciar Edição
  const iniciarEdicao = (post) => {
    setEditando(post.id);
    setTituloEdit(post.title);
    setCorpoEdit(post.body);
  };

  //Cancelar edição
  const cancelarEdicao = () => {
    setEditando(null);
    setTituloEdit("");
    setCorpoEdit("");
  };

  //Deletar Post
  const deletarPost = async (id) => {
    //Confirmar antes de deletar
    if (!window.confirm("Tem certeza que deseja deletar este post?")) {
      return;
    }

    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${id}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        //Remove o post da list (atualiza o estado)
        setPosts(posts.filter((post) => post.id !== id));
        alert("Post deletado com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao deletar:", error);
      alert("Erro ao deletar o post.");
    }
  };

  // ===== SALVAR EDIÇÃO (PUT) =====
  const salvarEdicao = async (id) => {
    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            //converte objeto em json
            id: id,
            title: tituloEdit,
            body: corpoEdit,
            userId: 1,
          }),
        }
      );

      if (response.ok) {
        // Atualiza o post na lista local
        setPosts(
          posts.map((post) =>
            post.id === id
              ? { ...post, title: tituloEdit, body: corpoEdit }
              : post
          )
        );

        // Limpa a edição
        setEditando(null);
        setTituloEdit("");
        setCorpoEdit("");

        alert("Post atualizado com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar edição");
    }
  };

  // ===== CRIAR NOVO POST (POST) =====
  const criarPost = async () => {
    if (!novoTitulo.trim() || !novoCorpo.trim()) {
      alert("Preencha título e conteúdo");
      return;
    }

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: novoTitulo,
            body: novoCorpo,
            userId: 1,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();

        // Adiciona o novo post NO INÍCIO da lista
        setPosts([data, ...posts]);

        // Limpa e fecha o formulário
        setNovoTitulo("");
        setNovoCorpo("");
        setCriando(false);

        alert("Post criado com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao criar post:", error);
      alert("Erro ao criar post");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "f5f5f5",
        padding: "20px",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <h1
          style={{ textAlign: "center", color: "#333", marginBottom: "30px" }}
        >
          Mini Blog - CRUD Completo (API)
        </h1>
        {/* BOTÃO CRIAR NOVO POST */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <button
            onClick={() => setCriando(!criando)}
            style={{
              padding: "12px 24px",
              backgroundColor: "#0366d6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Plus size={20} />
            {criando ? "Cancelar" : "Novo Post"}
          </button>
        </div>
        {/* FORMULÁRIO DE CRIAÇÃO */}
        {criando && (
          <div
            style={{
              backgroundColor: "white",
              padding: "36px",
              marginBottom: "20px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              border: "2px solid #0366d6",
            }}
          >
            <h3 style={{ marginTop: 0, color: "#333" }}>✨ Criar Novo Post</h3>

            <input
              type="text"
              value={novoTitulo}
              onChange={(e) => setNovoTitulo(e.target.value)}
              placeholder="Título do post"
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                border: "1px solid #ddd",
                borderRadius: "5px",
                fontSize: "16px",
              }}
            />

            <textarea
              value={novoCorpo}
              onChange={(e) => setNovoCorpo(e.target.value)}
              placeholder="Conteúdo do post"
              rows="5"
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                border: "1px solid #ddd",
                borderRadius: "5px",
                fontSize: "14px",
                resize: "vertical",
              }}
            />

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={criarPost}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Publicar
              </button>

              <button
                onClick={() => {
                  setCriando(false);
                  setNovoTitulo("");
                  setNovoCorpo("");
                }}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
        {loading ? (
          <p style={{ textAlign: "center" }}>Carregando posts...</p>
        ) : (
          <div>
            {posts.map((post) => (
              <div
                key={post.id}
                style={{
                  backgroundColor: "white",
                  padding: "20px",
                  marginBottom: "15px",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {/* SE ESTÁ EDITANDO ESTE POST */}
                {editando === post.id ? (
                  <div>
                    <h3 style={{ marginTop: 0, color: "#333" }}>
                      ✏️ Editando Post
                    </h3>

                    <input
                      type="text"
                      value={tituloEdit}
                      onChange={(e) => setTituloEdit(e.target.value)}
                      placeholder="Título"
                      style={{
                        width: "100%",
                        padding: "10px",
                        marginBottom: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "5px",
                        fontSize: "16px",
                      }}
                    />

                    <textarea
                      value={corpoEdit}
                      onChange={(e) => setCorpoEdit(e.target.value)}
                      placeholder="Conteúdo"
                      rows="4"
                      style={{
                        width: "100%",
                        padding: "10px",
                        marginBottom: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "5px",
                        fontSize: "14px",
                        resize: "vertical",
                      }}
                    />

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        onClick={() => salvarEdicao(post.id)}
                        style={{
                          padding: "8px 15px",
                          backgroundColor: "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Salvar
                      </button>

                      <button
                        onClick={cancelarEdicao}
                        style={{
                          padding: "8px 15px",
                          backgroundColor: "#6c757d",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  // SE NÃO ESTÁ EDITANDO, MOSTRA NORMAL
                  <div>
                    <h2 style={{ margin: "0 0 10px 0", color: "#333" }}>
                      {post.title}
                    </h2>
                    <p style={{ color: "#666", margin: "0 0 15px 0" }}>
                      {post.body}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginTop: "16px",
                      }}
                    >
                      <button
                        onClick={() => buscarComentarios(post.id)}
                        style={{
                          padding: "8px 15px",
                          backgroundColor: "#0366d6",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <MessageCircle size={16} />
                        {postExpandido === post.id ? "Ocultar" : "Comentários"}
                      </button>

                      <button
                        onClick={() => iniciarEdicao(post)}
                        style={{
                          padding: "8px 15px",
                          backgroundColor: "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Edit size={16} />
                        Editar
                      </button>

                      <button
                        onClick={() => deletarPost(post.id)}
                        style={{
                          padding: "8px 15px",
                          backgroundColor: "#dc3545",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Trash2 size={16} />
                        Deletar
                      </button>
                    </div>

                    {/* COMENTÁRIOS */}
                    {postExpandido === post.id && comentarios[post.id] && (
                      <div
                        style={{
                          marginTop: "20px",
                          paddingTop: "20px",
                          borderTop: "1px solid #ddd",
                        }}
                      >
                        <h3 style={{ color: "#333", marginBottom: "15px" }}>
                          💬 Comentários ({comentarios[post.id].length})
                        </h3>
                        {comentarios[post.id].map((comentario) => (
                          <div
                            key={comentario.id}
                            style={{
                              backgroundColor: "#f8f9fa",
                              padding: "12px",
                              marginBottom: "10px",
                              borderRadius: "5px",
                            }}
                          >
                            <p
                              style={{
                                margin: "0 0 5px 0",
                                fontWeight: "bold",
                                color: "#0366d6",
                                fontSize: "14px",
                              }}
                            >
                              {comentario.email}
                            </p>
                            <p
                              style={{
                                margin: "0",
                                color: "#666",
                                fontSize: "14px",
                              }}
                            >
                              {comentario.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
