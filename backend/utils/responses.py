from flask import jsonify


def sucesso(mensagem, dados=None, status=200):

    resposta = {
        "sucesso": True,
        "mensagem": mensagem
    }

    if dados is not None:
        resposta["dados"] = dados

    return jsonify(resposta), status


def erro(codigo, mensagem, status=400, detalhes=None):

    resposta = {
        "sucesso": False,
        "erro": {
            "codigo": codigo,
            "mensagem": mensagem
        }
    }

    if detalhes is not None:
        resposta["erro"]["detalhes"] = detalhes

    return jsonify(resposta), status